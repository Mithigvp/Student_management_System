const express = require("express");
const router = express.Router();
const c = require("../controllers/profileController");
const { protect, studentOnly } = require("../middleware/authMiddleware");

// Both roles: own profile
router.get("/profile", protect, c.getProfile);
router.put("/profile", protect, c.updateProfile);

// Students only: own dashboard data
router.get("/dashboard", studentOnly, c.getStudentDashboard);
router.get("/academic", studentOnly, c.getAcademicDetails);
router.get("/announcements", studentOnly, c.getMyAnnouncements);

module.exports = router;
