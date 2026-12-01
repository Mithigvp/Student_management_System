const rateLimit = require("express-rate-limit");

const make = (windowMinutes, max, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

// Brute-force protection
const loginLimiter = make(15, 10, "Too many login attempts. Please try again after 15 minutes");
const registerLimiter = make(60, 20, "Too many registrations from this device. Try again later");
const passwordResetLimiter = make(15, 5, "Too many password reset requests. Try again after 15 minutes");
const contactLimiter = make(60, 10, "Too many messages sent. Please try again later");

module.exports = { loginLimiter, registerLimiter, passwordResetLimiter, contactLimiter };
