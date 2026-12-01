const express = require("express");
const router = express.Router();
const c = require("../controllers/adminController");
const { adminOnly } = require("../middleware/authMiddleware");

router.use(adminOnly);
router.get("/stats", c.getDashboardStats);
router.get("/reports", c.getReports);
router.get("/activity", c.getActivityLogs);
router.get("/users", c.getUsers);
router.patch("/users/:id/status", c.setUserStatus);

module.exports = router;
