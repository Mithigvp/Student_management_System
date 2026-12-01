// Creates (or promotes) the FIRST admin account.
// Usage:   npm run create-admin
//          npm run create-admin -- "Admin Name" admin@example.com MyPassword123
// If no arguments are given, ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD from .env are used.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const User = require("../models/User");
const { isEmail, passwordProblem } = require("../utils/validators");

(async () => {
  const [argName, argEmail, argPassword] = process.argv.slice(2);
  const name = argName || process.env.ADMIN_NAME || "System Admin";
  const email = (argEmail || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = argPassword || process.env.ADMIN_PASSWORD || "";

  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes("YOUR_MONGODB")) {
    console.error("Set a real MONGO_URI in backend/.env first.");
    process.exit(1);
  }
  if (!isEmail(email)) { console.error("A valid admin email is required."); process.exit(1); }
  const problem = passwordProblem(password);
  if (problem) { console.error(problem); process.exit(1); }

  await mongoose.connect(process.env.MONGO_URI, { dbName: "student_management_db" });
  const existing = await User.findOne({ email });
  if (existing) {
    console.error(`A user with ${email} already exists (role: ${existing.role}). Nothing changed.`);
  } else {
    await User.create({ name, email, password, role: "admin" });
    console.log(`Admin account created: ${email}`);
    console.log("Login at http://localhost:5173/login and change this password after first login.");
  }
  await mongoose.disconnect();
})().catch((err) => { console.error(err.message); process.exit(1); });
