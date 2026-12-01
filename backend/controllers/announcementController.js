const Announcement = require("../models/Announcement");
const Course = require("../models/Course");
const Department = require("../models/Department");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isObjectId, escapeRegex, getPagination } = require("../utils/validators");
const { logActivity } = require("../utils/activity");
const { dispatchDueAnnouncements } = require("../utils/announcements");

const FIELDS = ["title", "content", "status", "publishDate", "audience", "targetCourse", "targetDepartment"];
const pick = (body) => {
  const d = {};
  FIELDS.forEach((f) => { if (body[f] !== undefined) d[f] = body[f]; });
  if (d.publishDate === "") delete d.publishDate;
  return d;
};

// The target group must exist
const checkAudience = async (d) => {
  if (d.audience === "course") {
    if (!d.targetCourse || !(await Course.exists({ name: d.targetCourse }))) throw httpError(400, "Please select a valid course for this announcement");
    d.targetDepartment = undefined;
  } else if (d.audience === "department") {
    if (!d.targetDepartment || !(await Department.exists({ name: d.targetDepartment }))) throw httpError(400, "Please select a valid department for this announcement");
    d.targetCourse = undefined;
  } else if (d.audience === "all") {
    d.targetCourse = undefined;
    d.targetDepartment = undefined;
  }
};

// GET /api/announcements (admin) ?keyword= &status= &page= &limit=
const getAnnouncements = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.keyword && String(req.query.keyword).trim()) {
    query.title = new RegExp(escapeRegex(String(req.query.keyword).trim()), "i");
  }
  if (["Draft", "Published"].includes(req.query.status)) query.status = req.query.status;
  const { page, limit, skip } = getPagination(req.query, 10);
  const [data, total] = await Promise.all([
    Announcement.find(query).populate("createdBy", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Announcement.countDocuments(query),
  ]);
  res.status(200).json({ success: true, data, pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } });
});

// POST /api/announcements (admin)
const createAnnouncement = asyncHandler(async (req, res) => {
  const data = pick(req.body || {});
  await checkAudience(data);
  const a = await Announcement.create({ ...data, createdBy: req.user._id });
  await dispatchDueAnnouncements(); // sends notifications now if it is published and due
  await logActivity(req.user, a.status === "Published" ? "Published announcement" : "Created announcement draft", "Announcement", a.title);
  res.status(201).json({ success: true, message: "Announcement saved successfully", data: a });
});

// PUT /api/announcements/:id (admin) - also used to publish / unpublish (status)
const updateAnnouncement = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid announcement ID format");
  const data = pick(req.body || {});
  if (Object.keys(data).length === 0) throw httpError(400, "No valid data provided for update");
  const a = await Announcement.findById(req.params.id);
  if (!a) throw httpError(404, "Announcement not found");
  data.audience = data.audience || a.audience;
  if (data.audience === "course" && data.targetCourse === undefined) data.targetCourse = a.targetCourse;
  if (data.audience === "department" && data.targetDepartment === undefined) data.targetDepartment = a.targetDepartment;
  await checkAudience(data);
  a.set(data);
  await a.save();
  await dispatchDueAnnouncements();
  await logActivity(req.user, "Updated announcement", "Announcement", `${a.title} (${a.status})`);
  res.status(200).json({ success: true, message: "Announcement updated successfully", data: a });
});

// DELETE /api/announcements/:id (admin)
const deleteAnnouncement = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid announcement ID format");
  const a = await Announcement.findByIdAndDelete(req.params.id);
  if (!a) throw httpError(404, "Announcement not found");
  await logActivity(req.user, "Deleted announcement", "Announcement", a.title);
  res.status(200).json({ success: true, message: "Announcement deleted successfully" });
});

module.exports = { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement };
