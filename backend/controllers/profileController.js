const User = require("../models/User");
const Student = require("../models/Student");
const Course = require("../models/Course");
const Department = require("../models/Department");
const Announcement = require("../models/Announcement");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isPhone, getPagination } = require("../utils/validators");
const { logActivity } = require("../utils/activity");
const { dispatchDueAnnouncements, visibleAnnouncementsFilter } = require("../utils/announcements");

// The logged-in student's own record. Always found through req.user - never through an ID in the URL.
const getOwnStudent = async (user) => {
  const student = user.student ? await Student.findById(user.student) : null;
  if (!student) throw httpError(404, "No student record is linked to your account");
  return student;
};

// GET /api/me/profile  (admin or student)
const getProfile = asyncHandler(async (req, res) => {
  const data = { user: req.user.toSafeJSON(), student: null };
  if (req.user.role === "student" && req.user.student) data.student = await Student.findById(req.user.student);
  res.status(200).json({ success: true, data });
});

// PUT /api/me/profile  (admin or student)
// Permitted fields only. role, email, isActive, studentId, course, department... can NOT be changed here.
const updateProfile = asyncHandler(async (req, res) => {
  const b = req.body || {};
  const user = await User.findById(req.user._id);
  const changes = {};

  if (b.phone !== undefined) {
    if (!isPhone(String(b.phone))) throw httpError(400, "Phone number must be exactly 10 digits");
    changes.phone = String(b.phone).trim();
  }
  if (b.address !== undefined) {
    if (!String(b.address).trim()) throw httpError(400, "Address cannot be empty");
    changes.address = String(b.address).trim();
  }
  if (req.user.role === "admin" && b.name !== undefined) {
    if (String(b.name).trim().length < 2) throw httpError(400, "Name must be at least 2 characters");
    changes.name = String(b.name).trim();
  }
  if (Object.keys(changes).length === 0) throw httpError(400, "No permitted fields provided");

  user.set(changes);
  await user.save();

  if (user.role === "student" && user.student) {
    const studentChanges = {};
    if (changes.phone) studentChanges.phone = changes.phone;
    if (changes.address) studentChanges.address = changes.address;
    if (b.dateOfBirth) studentChanges.dateOfBirth = b.dateOfBirth;
    await Student.findByIdAndUpdate(user.student, studentChanges, { runValidators: true });
  }
  await logActivity(user, "Updated own profile", "User");
  res.status(200).json({ success: true, message: "Profile updated successfully", data: user.toSafeJSON() });
});

// GET /api/me/dashboard  (student)
const getStudentDashboard = asyncHandler(async (req, res) => {
  await dispatchDueAnnouncements();
  const student = await getOwnStudent(req.user);
  const [announcements, notifications, unreadCount] = await Promise.all([
    Announcement.find(visibleAnnouncementsFilter(student)).sort({ publishDate: -1 }).limit(5).select("title content publishDate audience"),
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);
  res.status(200).json({ success: true, data: { user: req.user.toSafeJSON(), student, announcements, notifications, unreadCount } });
});

// GET /api/me/academic  (student) - own course and department details
const getAcademicDetails = asyncHandler(async (req, res) => {
  const student = await getOwnStudent(req.user);
  const [course, department] = await Promise.all([
    Course.findOne({ name: student.course }).populate("department", "name"),
    Department.findOne({ name: student.department }),
  ]);
  res.status(200).json({ success: true, data: { student, course, department } });
});

// GET /api/me/announcements  (student) - only announcements meant for this student
const getMyAnnouncements = asyncHandler(async (req, res) => {
  await dispatchDueAnnouncements();
  const student = await getOwnStudent(req.user);
  const filter = visibleAnnouncementsFilter(student);
  const { page, limit, skip } = getPagination(req.query, 10);
  const [data, total] = await Promise.all([
    Announcement.find(filter).sort({ publishDate: -1 }).skip(skip).limit(limit).select("title content publishDate audience targetCourse targetDepartment"),
    Announcement.countDocuments(filter),
  ]);
  res.status(200).json({ success: true, data, pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } });
});

module.exports = { getProfile, updateProfile, getStudentDashboard, getAcademicDetails, getMyAnnouncements };
