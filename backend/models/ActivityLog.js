const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    userName: { type: String, trim: true },
    role: { type: String },
    action: { type: String, required: true, trim: true }, // e.g. "Created student"
    entity: { type: String, trim: true },                 // e.g. "Student"
    details: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ActivityLog", activityLogSchema, "activitylogs");
