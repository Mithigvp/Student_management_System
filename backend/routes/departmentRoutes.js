const express = require("express");
const router = express.Router();
const c = require("../controllers/departmentController");
const { adminOnly } = require("../middleware/authMiddleware");

router.use(adminOnly);
router.route("/").get(c.getDepartments).post(c.createDepartment);
router.put("/:id/courses", c.assignCourses);
router.route("/:id").get(c.getDepartment).put(c.updateDepartment).delete(c.deleteDepartment);

module.exports = router;
