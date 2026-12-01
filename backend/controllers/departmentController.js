const Department = require("../models/Department");
const Course = require("../models/Course");
const Student = require("../models/Student");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isObjectId, escapeRegex } = require("../utils/validators");
const { logActivity } = require("../utils/activity");

const FIELDS = ["name", "code", "description", "headOfDepartment"];
const pick = (body) => {
  const d = {};
  FIELDS.forEach((f) => { if (body[f] !== undefined) d[f] = body[f]; });
  return d;
};

// GET /api/departments (admin) ?keyword=
const getDepartments = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.keyword && String(req.query.keyword).trim()) {
    const rx = new RegExp(escapeRegex(String(req.query.keyword).trim()), "i");
    query.$or = [{ name: rx }, { code: rx }];
  }
  const [departments, courseCounts, studentCounts] = await Promise.all([
    Department.find(query).sort({ name: 1 }).lean(),
    Course.aggregate([{ $group: { _id: "$department", count: { $sum: 1 } } }]),
    Student.aggregate([{ $group: { _id: "$department", count: { $sum: 1 } } }]),
  ]);
  const cMap = Object.fromEntries(courseCounts.map((x) => [String(x._id), x.count]));
  const sMap = Object.fromEntries(studentCounts.map((x) => [x._id, x.count]));
  const data = departments.map((d) => ({ ...d, courseCount: cMap[String(d._id)] || 0, studentCount: sMap[d.name] || 0 }));
  res.status(200).json({ success: true, count: data.length, data });
});

// GET /api/departments/:id (admin) - details with its courses and students
const getDepartment = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid department ID format");
  const dept = await Department.findById(req.params.id).lean();
  if (!dept) throw httpError(404, "Department not found");
  const [courses, students] = await Promise.all([
    Course.find({ department: dept._id }).sort({ name: 1 }),
    Student.find({ department: dept.name }).sort({ fullName: 1 }).select("studentId fullName email course semester status"),
  ]);
  res.status(200).json({ success: true, data: { ...dept, courses, students } });
});

// POST /api/departments (admin)
const createDepartment = asyncHandler(async (req, res) => {
  const data = pick(req.body || {});
  if (!data.name || !String(data.name).trim()) throw httpError(400, "Department name is required");
  const dept = await Department.create(data);
  await logActivity(req.user, "Added department", "Department", dept.name);
  res.status(201).json({ success: true, message: "Department created successfully", data: dept });
});

// PUT /api/departments/:id (admin) - renaming also updates students of that department
const updateDepartment = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid department ID format");
  const data = pick(req.body || {});
  if (Object.keys(data).length === 0) throw httpError(400, "No valid data provided for update");
  const dept = await Department.findById(req.params.id);
  if (!dept) throw httpError(404, "Department not found");
  const oldName = dept.name;
  dept.set(data);
  await dept.save();
  if (oldName !== dept.name) await Student.updateMany({ department: oldName }, { department: dept.name });
  await logActivity(req.user, "Updated department", "Department", dept.name);
  res.status(200).json({ success: true, message: "Department updated successfully", data: dept });
});

// PUT /api/departments/:id/courses (admin) body: { courseIds: [] } - assigns courses to this department
const assignCourses = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { courseIds } = req.body || {};
  if (!isObjectId(id)) throw httpError(400, "Invalid department ID format");
  if (!Array.isArray(courseIds) || courseIds.length === 0 || !courseIds.every(isObjectId)) {
    throw httpError(400, "courseIds must be a non-empty array of valid course IDs");
  }
  const dept = await Department.findById(id);
  if (!dept) throw httpError(404, "Department not found");
  const courses = await Course.find({ _id: { $in: courseIds } });
  if (courses.length !== courseIds.length) throw httpError(404, "One or more courses were not found");

  for (const course of courses) {
    course.department = dept._id;
    await course.save();
    await Student.updateMany({ course: course.name }, { department: dept.name }); // students follow their course
  }
  await logActivity(req.user, "Assigned courses to department", "Department", `${courses.length} course(s) -> ${dept.name}`);
  res.status(200).json({ success: true, message: `${courses.length} course(s) assigned to ${dept.name}` });
});

// DELETE /api/departments/:id (admin) - blocked while courses or students use it
const deleteDepartment = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid department ID format");
  const dept = await Department.findById(req.params.id);
  if (!dept) throw httpError(404, "Department not found");
  const [courses, students] = await Promise.all([
    Course.countDocuments({ department: dept._id }),
    Student.countDocuments({ department: dept.name }),
  ]);
  if (courses > 0) throw httpError(409, `Cannot delete: ${courses} course(s) belong to this department. Reassign them first`);
  if (students > 0) throw httpError(409, `Cannot delete: ${students} student(s) belong to this department. Reassign them first`);
  await dept.deleteOne();
  await logActivity(req.user, "Deleted department", "Department", dept.name);
  res.status(200).json({ success: true, message: "Department deleted successfully" });
});

module.exports = { getDepartments, getDepartment, createDepartment, updateDepartment, assignCourses, deleteDepartment };
