const express = require("express");
const router = express.Router();
const c = require("../controllers/announcementController");
const { adminOnly } = require("../middleware/authMiddleware");

router.use(adminOnly);
router.route("/").get(c.getAnnouncements).post(c.createAnnouncement);
router.route("/:id").put(c.updateAnnouncement).delete(c.deleteAnnouncement);

module.exports = router;
