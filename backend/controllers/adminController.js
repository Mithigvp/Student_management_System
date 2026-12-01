const Student = require("../models/Student");
const User = require("../models/User");
const Course = require("../models/Course");
const Department = require("../models/Department");
const Contact = require("../models/Contact");
const ActivityLog = require("../models/ActivityLog");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isObjectId, escapeRegex, getPagination } = require("../utils/validators");
const { logActivity } = require("../utils/activity");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// [{ _id: "BCA", count: 3 }] -> [{ label: "BCA", value: 3 }]
const groupBy = async (field) => {
  const rows = await Student.aggregate([
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
  ]);
  return rows.map((r) => ({ label: r._id || "Not set", value: r.count }));
};

// Student registrations per month for the last N months (months with 0 are included)
const monthlyRegistrations = async (months) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
  const rows = await Student.aggregate([
    { $match: { createdAt: { $gte: start } } },
    { $group: { _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(rows.map((r) => [`${r._id.y}-${r._id.m}`, r.count]));
  const result = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    result.push({ label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, value: map[`${d.getFullYear()}-${d.getMonth() + 1}`] || 0 });
  }
  return result;
};

// GET /api/admin/stats - everything the Admin Dashboard shows, all from MongoDB
const getDashboardStats = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [
    totalStudents, activeStudents, inactiveStudents, totalCourses, totalDepartments,
    newRegistrations, totalMessages, unreadMessages,
    byCourse, byDepartment, monthly, recentStudents, latestMessages, recentActivities,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: "Active" }),
    Student.countDocuments({ status: "Inactive" }),
    Course.countDocuments(),
    Department.countDocuments(),
    Student.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Contact.countDocuments(),
    Contact.countDocuments({ read: false }),
    groupBy("course"),
    groupBy("department"),
    monthlyRegistrations(6),
    Student.find().sort({ createdAt: -1 }).limit(5).select("studentId fullName email course department status createdAt"),
    Contact.find().sort({ createdAt: -1 }).limit(5),
    ActivityLog.find().sort({ createdAt: -1 }).limit(8),
  ]);

  res.status(200).json({
    success: true,
    data: {
      cards: { totalStudents, activeStudents, inactiveStudents, totalCourses, totalDepartments, newRegistrations, totalMessages, unreadMessages },
      charts: {
        byCourse, byDepartment, monthly,
        activeInactive: [{ label: "Active", value: activeStudents }, { label: "Inactive", value: inactiveStudents }],
      },
      recentStudents, latestMessages, recentActivities,
    },
  });
});

// GET /api/admin/reports
const getReports = asyncHandler(async (req, res) => {
  const [total, active, byCourse, byDepartment, bySemester, byGender, byStatus, monthly, courses, departments] = await Promise.all([
    Student.countDocuments(), Student.countDocuments({ status: "Active" }),
    groupBy("course"), groupBy("department"), groupBy("semester"), groupBy("gender"), groupBy("status"),
    monthlyRegistrations(12), Course.countDocuments(), Department.countDocuments(),
  ]);
  res.status(200).json({
    success: true,
    data: {
      summary: { totalStudents: total, activeStudents: active, inactiveStudents: total - active, totalCourses: courses, totalDepartments: departments },
      byCourse, byDepartment, bySemester, byGender, byStatus, monthly,
    },
  });
});

// GET /api/admin/activity ?keyword= &page= &limit=
const getActivityLogs = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.keyword && String(req.query.keyword).trim()) {
    const rx = new RegExp(escapeRegex(String(req.query.keyword).trim()), "i");
    query.$or = [{ userName: rx }, { action: rx }, { entity: rx }, { details: rx }];
  }
  const { page, limit, skip } = getPagination(req.query, 15);
  const [data, total] = await Promise.all([
    ActivityLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ActivityLog.countDocuments(query),
  ]);
  res.status(200).json({ success: true, data, pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } });
});

// GET /api/admin/users ?keyword= &role= &status=active|inactive &page= &limit=
const getUsers = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.keyword && String(req.query.keyword).trim()) {
    const rx = new RegExp(escapeRegex(String(req.query.keyword).trim()), "i");
    query.$or = [{ name: rx }, { email: rx }];
  }
  if (["admin", "student"].includes(req.query.role)) query.role = req.query.role;
  if (req.query.status === "active") query.isActive = true;
  if (req.query.status === "inactive") query.isActive = false;
  const { page, limit, skip } = getPagination(req.query, 10);
  const [data, total] = await Promise.all([
    User.find(query).populate("student", "studentId course department").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query),
  ]);
  res.status(200).json({
    success: true,
    data: data.map((u) => ({ ...u.toSafeJSON(), student: u.student })),
    pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
  });
});

// PATCH /api/admin/users/:id/status  body: { isActive: true|false }
const setUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body || {};
  if (!isObjectId(id)) throw httpError(400, "Invalid user ID format");
  if (typeof isActive !== "boolean") throw httpError(400, "isActive must be true or false");
  if (String(req.user._id) === id) throw httpError(400, "You cannot change the status of your own account");

  const user = await User.findById(id);
  if (!user) throw httpError(404, "User not found");
  user.isActive = isActive;
  await user.save();
  if (user.student) await Student.findByIdAndUpdate(user.student, { status: isActive ? "Active" : "Inactive" });
  await logActivity(req.user, isActive ? "Activated account" : "Deactivated account", "User", `${user.name} (${user.email})`);
  res.status(200).json({ success: true, message: `Account ${isActive ? "activated" : "deactivated"}`, data: user.toSafeJSON() });
});

module.exports = { getDashboardStats, getReports, getActivityLogs, getUsers, setUserStatus };
