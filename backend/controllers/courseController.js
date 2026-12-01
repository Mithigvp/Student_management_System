const Course = require("../models/Course");
const Department = require("../models/Department");
const Student = require("../models/Student");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isObjectId, escapeRegex } = require("../utils/validators");
const { logActivity } = require("../utils/activity");

const FIELDS = ["name", "code", "duration", "description", "department", "status"];
const pick = (body) => {
  const d = {};
  FIELDS.forEach((f) => { if (body[f] !== undefined) d[f] = body[f]; });
  return d;
};

const checkDepartment = async (id) => {
  if (!isObjectId(id)) throw httpError(400, "Please select a valid department");
  const dept = await Department.findById(id);
  if (!dept) throw httpError(404, "Department not found");
  return dept;
};

// GET /api/courses (admin) ?keyword= &department=<id> &status=
const getCourses = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.keyword && String(req.query.keyword).trim()) {
    const rx = new RegExp(escapeRegex(String(req.query.keyword).trim()), "i");
    query.$or = [{ name: rx }, { code: rx }];
  }
  if (req.query.department && isObjectId(req.query.department)) query.department = req.query.department;
  if (["Active", "Inactive"].includes(req.query.status)) query.status = req.query.status;

  const [courses, counts] = await Promise.all([
    Course.find(query).populate("department", "name").sort({ name: 1 }).lean(),
    Student.aggregate([{ $group: { _id: "$course", count: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((x) => [x._id, x.count]));
  const data = courses.map((c) => ({ ...c, studentCount: map[c.name] || 0 }));
  res.status(200).json({ success: true, count: data.length, data });
});

// GET /api/courses/:id (admin) - course with its students
const getCourse = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid course ID format");
  const course = await Course.findById(req.params.id).populate("department", "name").lean();
  if (!course) throw httpError(404, "Course not found");
  const students = await Student.find({ course: course.name }).sort({ fullName: 1 }).select("studentId fullName email semester status");
  res.status(200).json({ success: true, data: { ...course, students } });
});

// POST /api/courses (admin)
const createCourse = asyncHandler(async (req, res) => {
  const data = pick(req.body || {});
  await checkDepartment(data.department);
  const course = await Course.create(data);
  await logActivity(req.user, "Added course", "Course", `${course.name} (${course.code})`);
  res.status(201).json({ success: true, message: "Course created successfully", data: course });
});

// PUT /api/courses/:id (admin) - renaming / moving a course also updates its students
const updateCourse = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid course ID format");
  const data = pick(req.body || {});
  if (Object.keys(data).length === 0) throw httpError(400, "No valid data provided for update");
  const course = await Course.findById(req.params.id);
  if (!course) throw httpError(404, "Course not found");
  let dept = null;
  if (data.department !== undefined) dept = await checkDepartment(data.department);

  const oldName = course.name;
  course.set(data);
  await course.save();
  if (!dept) dept = await Department.findById(course.department);
  const update = { course: course.name };
  if (dept) update.department = dept.name;
  await Student.updateMany({ course: oldName }, update);
  await logActivity(req.user, "Updated course", "Course", `${course.name} (${course.code})`);
  res.status(200).json({ success: true, message: "Course updated successfully", data: course });
});

// POST /api/courses/:id/assign (admin) body: { studentIds: [] } - assigns students to this course
const assignStudents = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { studentIds } = req.body || {};
  if (!isObjectId(id)) throw httpError(400, "Invalid course ID format");
  if (!Array.isArray(studentIds) || studentIds.length === 0 || !studentIds.every(isObjectId)) {
    throw httpError(400, "studentIds must be a non-empty array of valid student IDs");
  }
  const course = await Course.findById(id).populate("department", "name");
  if (!course) throw httpError(404, "Course not found");
  if (course.status !== "Active") throw httpError(400, "Cannot assign students to an inactive course");
  const result = await Student.updateMany(
    { _id: { $in: studentIds } },
    { course: course.name, department: course.department.name }
  );
  await logActivity(req.user, "Assigned students to course", "Course", `${result.modifiedCount} student(s) -> ${course.name}`);
  res.status(200).json({ success: true, message: `${result.modifiedCount} student(s) assigned to ${course.name}` });
});

// DELETE /api/courses/:id (admin) - blocked while students are assigned
const deleteCourse = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid course ID format");
  const course = await Course.findById(req.params.id);
  if (!course) throw httpError(404, "Course not found");
  const count = await Student.countDocuments({ course: course.name });
  if (count > 0) throw httpError(409, `Cannot delete: ${count} student(s) are assigned to this course. Reassign them first`);
  await course.deleteOne();
  await logActivity(req.user, "Deleted course", "Course", `${course.name} (${course.code})`);
  res.status(200).json({ success: true, message: "Course deleted successfully" });
});

module.exports = { getCourses, getCourse, createCourse, updateCourse, assignStudents, deleteCourse };
