const express = require("express");
const router = express.Router();
const c = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { loginLimiter, registerLimiter, passwordResetLimiter } = require("../middleware/rateLimiters");

router.post("/register", registerLimiter, c.register);
router.post("/login", loginLimiter, c.login);
router.post("/logout", c.logout);
router.get("/me", protect, c.getMe);
router.post("/forgot-password", passwordResetLimiter, c.forgotPassword);
router.post("/reset-password/:token", passwordResetLimiter, c.resetPassword);
router.put("/change-password", protect, c.changePassword);

module.exports = router;
