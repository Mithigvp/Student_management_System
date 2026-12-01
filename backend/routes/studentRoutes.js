const express = require("express");
const router = express.Router();
const c = require("../controllers/studentController");
const { adminOnly } = require("../middleware/authMiddleware");

// Every student-management route is ADMIN ONLY (checked on the server for each request)
router.use(adminOnly);

// IMPORTANT: fixed paths (/stats, /search, /export, /filters) must come BEFORE /:id
router.get("/stats", c.getStats);
router.get("/search", c.searchStudents);
router.get("/export", c.exportStudentsCsv);
router.get("/filters", c.getFilterOptions);

router.route("/").get(c.getAllStudents).post(c.createStudent);
router.route("/:id").get(c.getStudentById).put(c.updateStudent).delete(c.deleteStudent);

module.exports = router;
