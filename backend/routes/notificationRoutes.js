const express = require("express");
const router = express.Router();
const c = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect); // admin and student can both read THEIR OWN notifications
router.get("/", c.getMyNotifications);
router.get("/unread-count", c.getUnreadCount);
router.patch("/read-all", c.markAllRead);
router.patch("/:id/read", c.markRead);

module.exports = router;
