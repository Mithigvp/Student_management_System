const mongoose = require("mongoose");

const isEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const isPhone = (v) => typeof v === "string" && /^[0-9]{10}$/.test(v.trim());
const isObjectId = (v) => mongoose.Types.ObjectId.isValid(v) && String(new mongoose.Types.ObjectId(v)) === String(v);

// At least 8 characters with a letter and a number
const passwordProblem = (v) => {
  if (typeof v !== "string" || v.length < 8) return "Password must be at least 8 characters";
  if (v.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) return "Password must contain at least one letter and one number";
  return null;
};

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Reads ?page= & ?limit= safely
const getPagination = (query, defaultLimit = 10, maxLimit = 100) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

module.exports = { isEmail, isPhone, isObjectId, passwordProblem, escapeRegex, getPagination };
