const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isObjectId, getPagination } = require("../utils/validators");
const { dispatchDueAnnouncements } = require("../utils/announcements");

// GET /api/notifications  (logged in) - ONLY the logged-in user's own notifications
const getMyNotifications = asyncHandler(async (req, res) => {
  if (req.user.role === "student") await dispatchDueAnnouncements();
  const filter = { user: req.user._id };
  if (req.query.unread === "true") filter.read = false;
  const { page, limit, skip } = getPagination(req.query, 20, 50);
  const [data, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);
  res.status(200).json({ success: true, data, unreadCount, pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } });
});

// GET /api/notifications/unread-count
const getUnreadCount = asyncHandler(async (req, res) => {
  if (req.user.role === "student") await dispatchDueAnnouncements();
  const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
  res.status(200).json({ success: true, unreadCount });
});

// PATCH /api/notifications/read-all
const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.status(200).json({ success: true, message: "All notifications marked as read" });
});

// PATCH /api/notifications/:id/read - the filter includes user, so nobody can touch another user's notification
const markRead = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw httpError(400, "Invalid notification ID format");
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true }, { new: true });
  if (!n) throw httpError(404, "Notification not found");
  res.status(200).json({ success: true, data: n });
});

module.exports = { getMyNotifications, getUnreadCount, markAllRead, markRead };
