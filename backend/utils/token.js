const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const COOKIE_NAME = "token";
const DAY_MS = 24 * 60 * 60 * 1000;

const signToken = (userId, days) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: `${days}d` });

// Stores the JWT in an HTTP-only cookie (JavaScript in the browser cannot read it)
const sendTokenCookie = (res, userId, remember = false) => {
  const days = remember ? 30 : 1;
  const token = signToken(userId, days);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    // "Remember me" = persistent cookie, otherwise a session cookie
    ...(remember ? { maxAge: days * DAY_MS } : {}),
  });
};

const clearTokenCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
};

// Reset tokens: random string sent to the user, only its SHA-256 hash is stored in the database
const createResetToken = () => {
  const raw = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");
  return { raw, hash };
};
const hashToken = (raw) => crypto.createHash("sha256").update(String(raw)).digest("hex");

module.exports = { COOKIE_NAME, sendTokenCookie, clearTokenCookie, createResetToken, hashToken };
