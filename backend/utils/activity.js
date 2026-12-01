const ActivityLog = require("../models/ActivityLog");
const Notification = require("../models/Notification");
const User = require("../models/User");

// Saves an entry in the Activity Logs. Never throws: logging must not break the request.
const logActivity = async (user, action, entity, details) => {
  try {
    await ActivityLog.create({
      user: user?._id,
      userName: user?.name || "Guest",
      role: user?.role,
      action,
      entity,
      details,
    });
  } catch (err) {
    console.error("Activity log failed:", err.message);
  }
};

// Creates a notification for every admin account (new registration, new contact message...)
const notifyAdmins = async (title, message, type, link) => {
  try {
    const admins = await User.find({ role: "admin", isActive: true }).select("_id");
    if (admins.length === 0) return;
    await Notification.insertMany(admins.map((a) => ({ user: a._id, title, message, type, link })));
  } catch (err) {
    console.error("Notify admins failed:", err.message);
  }
};

module.exports = { logActivity, notifyAdmins };
