const express = require("express");
const router = express.Router();
const c = require("../controllers/courseController");
const { adminOnly } = require("../middleware/authMiddleware");

router.use(adminOnly);
router.route("/").get(c.getCourses).post(c.createCourse);
router.post("/:id/assign", c.assignStudents);
router.route("/:id").get(c.getCourse).put(c.updateCourse).delete(c.deleteCourse);

module.exports = router;
