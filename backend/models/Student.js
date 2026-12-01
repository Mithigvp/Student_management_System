const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, "Student ID is required"],
      unique: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^[0-9]{10}$/, "Phone number must be exactly 10 digits"],
    },
    gender: {
      type: String,
      enum: { values: ["Male", "Female", "Other"], message: "Gender must be Male, Female or Other" },
    },
    dateOfBirth: { type: Date },
    course: { type: String, required: [true, "Course is required"], trim: true },
    department: { type: String, required: [true, "Department is required"], trim: true },
    semester: { type: String, trim: true },
    address: { type: String, trim: true },
    enrollmentDate: { type: Date },
    status: {
      type: String,
      enum: { values: ["Active", "Inactive"], message: "Status must be Active or Inactive" },
      default: "Active",
    },
    // Login account linked to this record (optional - admin-created students may have none)
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Collection name will be "students"
module.exports = mongoose.model("Student", studentSchema, "students");
