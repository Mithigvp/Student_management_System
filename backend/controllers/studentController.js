const Student = require("../models/Student");
const User = require("../models/User");
const Course = require("../models/Course");
const Department = require("../models/Department");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isObjectId, escapeRegex, getPagination, passwordProblem } = require("../utils/validators");
const { logActivity } = require("../utils/activity");

// Only these fields may be saved from the request body (the "user" link can never be set from outside)
const ALLOWED_FIELDS = [
  "studentId", "fullName", "email", "phone", "gender", "dateOfBirth",
  "course", "department", "semester", "address", "enrollmentDate", "status",
];

const pickFields = (body) => {
  const data = {};
  ALLOWED_FIELDS.forEach((f) => {
    if (body[f] !== undefined) data[f] = body[f];
  });
  ["gender", "dateOfBirth", "enrollmentDate"].forEach((f) => {
    if (data[f] === "") delete data[f];
  });
  return data;
};

// Builds a Mongo query from search keyword + filters
const buildQuery = (q) => {
  const query = {};
  if (q.keyword && String(q.keyword).trim()) {
    const rx = new RegExp(escapeRegex(String(q.keyword).trim()), "i");
    query.$or = [{ studentId: rx }, { fullName: rx }, { email: rx }, { course: rx }, { department: rx }];
  }
  ["course", "department", "semester", "gender", "status"].forEach((f) => {
    if (q[f] && String(q[f]).trim()) {
      query[f] = new RegExp(`^${escapeRegex(String(q[f]).trim())}$`, "i");
    }
  });
  return query;
};

const SORT_FIELDS = ["studentId", "fullName", "email", "course", "department", "semester", "status", "createdAt"];
const buildSort = (q) => {
  const field = SORT_FIELDS.includes(q.sort) ? q.sort : "createdAt";
  const order = q.order === "asc" ? 1 : -1;
  return { [field]: order, _id: 1 };
};

// Course and department must exist (they are chosen from lists the admin manages)
const checkCourseAndDepartment = async (data) => {
  if (data.course !== undefined && !(await Course.exists({ name: data.course }))) {
    throw httpError(400, `Course "${data.course}" does not exist. Add it in Manage Courses first`);
  }
  if (data.department !== undefined && !(await Department.exists({ name: data.department }))) {
    throw httpError(400, `Department "${data.department}" does not exist. Add it in Manage Departments first`);
  }
};

// POST /api/students  (admin) - optional "password" also creates a login account
const createStudent = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const data = pickFields(body);
  if (Object.keys(data).length === 0) throw httpError(400, "Request body is empty");
  await checkCourseAndDepartment(data);

  let account = null;
  if (body.password) {
    const problem = passwordProblem(body.password);
    if (problem) throw httpError(400, problem);
    if (data.email && (await User.exists({ email: String(data.email).trim().toLowerCase() }))) {
      throw httpError(409, "A user account with this email already exists");
    }
  }

  const student = await Student.create(data);
  if (body.password) {
    try {
      account = await User.create({
        name: student.fullName, email: student.email, phone: student.phone, address: student.address,
        gender: student.gender, password: body.password, role: "student", student: student._id,
        isActive: student.status === "Active",
      });
      student.user = account._id;
      await student.save();
    } catch (err) {
      await Student.findByIdAndDelete(student._id);
      throw err;
    }
  }
  await logActivity(req.user, "Added student", "Student", `${student.fullName} (${student.studentId})`);
  res.status(201).json({
    success: true,
    message: account ? "Student created with a login account" : "Student created successfully",
    data: student,
  });
});

// GET /api/students  (admin)
// Query: keyword, course, department, semester, gender, status, sort, order, page, limit
const getAllStudents = asyncHandler(async (req, res) => {
  const query = buildQuery(req.query);
  const { page, limit, skip } = getPagination(req.query, 10);
  const [students, total] = await Promise.all([
    Student.find(query).sort(buildSort(req.query)).skip(skip).limit(limit),
    Student.countDocuments(query),
  ]);
  res.status(200).json({
    success: true,
    count: students.length,
    data: students,
    pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
  });
});

// GET /api/students/filters  (admin) - distinct values used to fill filter dropdowns
const getFilterOptions = asyncHandler(async (req, res) => {
  const [courses, departments, semesters] = await Promise.all([
    Student.distinct("course"), Student.distinct("department"), Student.distinct("semester"),
  ]);
  const clean = (arr) => arr.filter(Boolean).sort();
  res.status(200).json({
    success: true,
    data: { courses: clean(courses), departments: clean(departments), semesters: clean(semesters) },
  });
});

// GET /api/students/search?keyword=value  (admin)
const searchStudents = asyncHandler(async (req, res) => {
  const students = await Student.find(buildQuery(req.query)).sort({ createdAt: -1 }).limit(100);
  res.status(200).json({ success: true, count: students.length, data: students });
});

// GET /api/students/stats  (admin) - kept from the first version of the project
const getStats = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [total, active, inactive, recentCount, recentStudents] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: "Active" }),
    Student.countDocuments({ status: "Inactive" }),
    Student.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Student.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.status(200).json({
    success: true,
    data: { totalStudents: total, activeStudents: active, inactiveStudents: inactive, recentlyAdded: recentCount, recentStudents },
  });
});

// CSV helpers. Cells starting with = + - @ are prefixed with ' to stop spreadsheet formula injection.
const csvCell = (value) => {
  if (value === undefined || value === null) return "";
  let s = value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

// GET /api/students/export  (admin) - same filters as the list, downloads a CSV file
const exportStudentsCsv = asyncHandler(async (req, res) => {
  const students = await Student.find(buildQuery(req.query)).sort(buildSort(req.query));
  const columns = [
    ["Student ID", "studentId"], ["Full Name", "fullName"], ["Email", "email"], ["Phone", "phone"],
    ["Gender", "gender"], ["Date of Birth", "dateOfBirth"], ["Course", "course"], ["Department", "department"],
    ["Semester", "semester"], ["Address", "address"], ["Enrollment Date", "enrollmentDate"],
    ["Status", "status"], ["Registered On", "createdAt"],
  ];
  const lines = [columns.map(([h]) => csvCell(h)).join(",")];
  students.forEach((s) => lines.push(columns.map(([, key]) => csvCell(s[key])).join(",")));

  await logActivity(req.user, "Exported students to CSV", "Student", `${students.length} records`);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="students.csv"');
  res.status(200).send("﻿" + lines.join("\r\n")); // BOM so Excel reads UTF-8 correctly
});

// GET /api/students/:id  (admin)
const getStudentById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw httpError(400, "Invalid student ID format");
  const student = await Student.findById(id).populate("user", "isActive lastLogin email");
  if (!student) throw httpError(404, "Student not found");
  res.status(200).json({ success: true, data: student });
});

// PUT /api/students/:id  (admin)
const updateStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw httpError(400, "Invalid student ID format");
  const data = pickFields(req.body || {});
  if (Object.keys(data).length === 0) throw httpError(400, "No valid data provided for update");

  const student = await Student.findById(id);
  if (!student) throw httpError(404, "Student not found");
  await checkCourseAndDepartment(data);

  if (data.email) {
    const email = String(data.email).trim().toLowerCase();
    const clash = await User.findOne({ email, _id: { $ne: student.user } });
    if (clash) throw httpError(409, "A user account with this email already exists");
  }

  student.set(data);
  await student.save(); // runs the schema validators

  // Keep the linked login account in sync
  if (student.user) {
    await User.findByIdAndUpdate(student.user, {
      name: student.fullName, email: student.email, phone: student.phone,
      address: student.address, gender: student.gender, isActive: student.status === "Active",
    }, { runValidators: true });
  }
  await logActivity(req.user, "Updated student", "Student", `${student.fullName} (${student.studentId})`);
  res.status(200).json({ success: true, message: "Student updated successfully", data: student });
});

// DELETE /api/students/:id  (admin) - also removes the linked login account
const deleteStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw httpError(400, "Invalid student ID format");
  const student = await Student.findByIdAndDelete(id);
  if (!student) throw httpError(404, "Student not found");
  if (student.user) {
    await User.findByIdAndDelete(student.user);
    await Notification.deleteMany({ user: student.user });
  }
  await logActivity(req.user, "Deleted student", "Student", `${student.fullName} (${student.studentId})`);
  res.status(200).json({ success: true, message: "Student deleted successfully" });
});

module.exports = {
  createStudent, getAllStudents, getFilterOptions, searchStudents, getStats,
  exportStudentsCsv, getStudentById, updateStudent, deleteStudent,
};
