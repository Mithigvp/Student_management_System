const Announcement = require("../models/Announcement");
const Notification = require("../models/Notification");
const Student = require("../models/Student");

// Finds the students (with login accounts) that an announcement is meant for
const getAudienceUserIds = async (announcement) => {
  const filter = { user: { $exists: true, $ne: null } };
  if (announcement.audience === "course") filter.course = announcement.targetCourse;
  if (announcement.audience === "department") filter.department = announcement.targetDepartment;
  const students = await Student.find(filter).select("user");
  return students.map((s) => s.user);
};

// Creates notifications for every Published announcement whose publish date has arrived.
// "notified" is flipped atomically first, so notifications are never created twice.
const dispatchDueAnnouncements = async () => {
  const due = await Announcement.find({ status: "Published", notified: false, publishDate: { $lte: new Date() } });
  for (const a of due) {
    const claimed = await Announcement.findOneAndUpdate({ _id: a._id, notified: false }, { notified: true });
    if (!claimed) continue;
    const userIds = await getAudienceUserIds(a);
    if (userIds.length) {
      await Notification.insertMany(
        userIds.map((u) => ({
          user: u, title: `New announcement: ${a.title}`, message: a.content.slice(0, 140),
          type: "announcement", link: "/student/announcements",
        }))
      );
    }
  }
};

// Announcements a given student is allowed to see
const visibleAnnouncementsFilter = (student) => ({
  status: "Published",
  publishDate: { $lte: new Date() },
  $or: [
    { audience: "all" },
    { audience: "course", targetCourse: student.course },
    { audience: "department", targetDepartment: student.department },
  ],
});

module.exports = { dispatchDueAnnouncements, visibleAnnouncementsFilter };
