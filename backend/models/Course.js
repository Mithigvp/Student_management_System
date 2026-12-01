const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Course name is required"], unique: true, trim: true },
    code: { type: String, required: [true, "Course code is required"], unique: true, trim: true, uppercase: true },
    duration: { type: String, required: [true, "Duration is required"], trim: true },
    description: { type: String, trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", required: [true, "Department is required"] },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema, "courses");
