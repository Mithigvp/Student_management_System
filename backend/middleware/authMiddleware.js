const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { COOKIE_NAME } = require("../utils/token");

// 1) protect: user must be logged in. Reads the JWT from the HTTP-only cookie
//    (Authorization: Bearer <token> is also accepted so Postman can be used).
const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies && req.cookies[COOKIE_NAME];
  const header = req.headers.authorization;
  if (!token && header && header.startsWith("Bearer ")) token = header.split(" ")[1];
  if (!token) throw httpError(401, "Not logged in. Please login to continue");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw httpError(401, "Session expired or invalid. Please login again");
  }

  // Always re-check the database so deleted / deactivated users lose access immediately
  const user = await User.findById(decoded.id);
  if (!user) throw httpError(401, "Account no longer exists");
  if (!user.isActive) throw httpError(403, "Your account is deactivated. Contact the administrator");

  req.user = user;
  next();
});

// 2) authorize("admin") / authorize("student"): checks the role on the SERVER
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(httpError(403, "You do not have permission to access this resource"));
  }
  next();
};

const adminOnly = [protect, authorize("admin")];
const studentOnly = [protect, authorize("student")];

module.exports = { protect, authorize, adminOnly, studentOnly };
