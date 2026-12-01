const express = require("express");
const router = express.Router();
const c = require("../controllers/contactController");
const { adminOnly } = require("../middleware/authMiddleware");
const { contactLimiter } = require("../middleware/rateLimiters");

// Public: anyone can send a message
router.post("/", contactLimiter, c.createContact);

// Admin only: read and manage messages
router.get("/", adminOnly, c.getContacts);
router.get("/:id", adminOnly, c.getContact);
router.patch("/:id/read", adminOnly, c.markContactRead);
router.delete("/:id", adminOnly, c.deleteContact);

module.exports = router;
