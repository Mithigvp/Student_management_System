// OPTIONAL: creates a few starter departments and courses so the registration page has choices.
// Usage: npm run seed-basics     (safe to run again - existing items are skipped)
// Admin can edit or delete these later from Manage Departments / Manage Courses.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Department = require("../models/Department");
const Course = require("../models/Course");

const data = [
  { dept: "Computer Science", code: "CS", courses: [["Bachelor of Computer Applications", "BCA", "3 Years"], ["Bachelor of Technology (CSE)", "BTECH-CSE", "4 Years"]] },
  { dept: "Management", code: "MGT", courses: [["Master of Business Administration", "MBA", "2 Years"]] },
  { dept: "Commerce", code: "COM", courses: [["Bachelor of Commerce", "BCOM", "3 Years"]] },
];

(async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes("YOUR_MONGODB")) {
    console.error("Set a real MONGO_URI in backend/.env first.");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI, { dbName: "student_management_db" });
  for (const d of data) {
    let dept = await Department.findOne({ name: d.dept });
    if (!dept) dept = await Department.create({ name: d.dept, code: d.code, description: `${d.dept} department` });
    for (const [name, code, duration] of d.courses) {
      if (!(await Course.findOne({ $or: [{ name }, { code }] }))) {
        await Course.create({ name, code, duration, department: dept._id, description: name });
      }
    }
  }
  console.log("Starter departments and courses are ready.");
  await mongoose.disconnect();
})().catch((err) => { console.error(err.message); process.exit(1); });
