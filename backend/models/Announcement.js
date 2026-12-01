const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    content: { type: String, required: [true, "Content is required"], trim: true },
    // Students only see an announcement when status = Published AND publishDate <= now
    status: { type: String, enum: ["Draft", "Published"], default: "Draft" },
    publishDate: { type: Date, default: Date.now },
    audience: { type: String, enum: ["all", "course", "department"], default: "all" },
    targetCourse: { type: String, trim: true },
    targetDepartment: { type: String, trim: true },
    // Set to true once notifications were created for the audience (prevents duplicates)
    notified: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Announcement", announcementSchema, "announcements");
