const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Department name is required"], unique: true, trim: true },
    code: { type: String, trim: true, uppercase: true },
    description: { type: String, trim: true },
    headOfDepartment: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Department", departmentSchema, "departments");
