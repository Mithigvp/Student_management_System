const express = require("express");
const router = express.Router();
const Course = require("../models/Course");
const Department = require("../models/Department");
const asyncHandler = require("../utils/asyncHandler");

// Public lists used by the Registration page dropdowns (names only, nothing sensitive)
router.get("/courses", asyncHandler(async (req, res) => {
  const courses = await Course.find({ status: "Active" }).populate("department", "name").sort({ name: 1 }).select("name code department");
  res.status(200).json({ success: true, data: courses });
}));

router.get("/departments", asyncHandler(async (req, res) => {
  const departments = await Department.find().sort({ name: 1 }).select("name code");
  res.status(200).json({ success: true, data: departments });
}));

module.exports = router;
