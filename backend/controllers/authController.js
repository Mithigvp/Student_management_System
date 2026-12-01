const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Student = require("../models/Student");
const Course = require("../models/Course");
const Department = require("../models/Department");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");
const { isEmail, isPhone, passwordProblem } = require("../utils/validators");
const { sendTokenCookie, clearTokenCookie, createResetToken, hashToken } = require("../utils/token");
const { logActivity, notifyAdmins } = require("../utils/activity");

// A fake hash used so a login for an unknown email takes about as long as a real one
const DUMMY_HASH = bcrypt.hashSync("dummy-password-123", 10);

// POST /api/auth/register  (public) - ALWAYS creates a student. A role in the body is ignored.
const register = asyncHandler(async (req, res) => {
  const b = req.body || {};
  const fullName = String(b.fullName || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const phone = String(b.phone || "").trim();
  const studentId = String(b.studentId || "").trim();
  const course = String(b.course || "").trim();
  const department = String(b.department || "").trim();
  const semester = String(b.semester || "").trim();
  const address = String(b.address || "").trim();
  const gender = b.gender;

  const errors = [];
  if (fullName.length < 2) errors.push("Full name must be at least 2 characters");
  if (!isEmail(email)) errors.push("Enter a valid email address");
  if (!isPhone(phone)) errors.push("Phone number must be exactly 10 digits");
  if (!studentId) errors.push("Student ID is required");
  if (!["Male", "Female", "Other"].includes(gender)) errors.push("Please select a gender");
  if (!course) errors.push("Course is required");
  if (!department) errors.push("Department is required");
  if (!semester) errors.push("Semester is required");
  if (!address) errors.push("Address is required");
  const pwProblem = passwordProblem(b.password);
  if (pwProblem) errors.push(pwProblem);
  else if (b.password !== b.confirmPassword) errors.push("Passwords do not match");
  if (b.acceptTerms !== true) errors.push("You must accept the terms and conditions");
  if (errors.length) throw httpError(400, errors.join(", "));

  // Course and department must really exist (chosen from the lists managed by the admin)
  const [courseDoc, deptDoc] = await Promise.all([
    Course.findOne({ name: course, status: "Active" }),
    Department.findOne({ name: department }),
  ]);
  if (!courseDoc) throw httpError(400, "Selected course does not exist or is not active");
  if (!deptDoc) throw httpError(400, "Selected department does not exist");

  // Duplicate checks
  if (await User.findOne({ email })) throw httpError(409, "An account with this email already exists");
  if (await Student.findOne({ email })) throw httpError(409, "A student with this email already exists");
  if (await Student.findOne({ studentId })) throw httpError(409, "A student with this Student ID already exists");

  const user = new User({ name: fullName, email, phone, address, gender, password: b.password, role: "student" });
  await user.save();
  try {
    const student = await Student.create({
      studentId, fullName, email, phone, gender, course, department, semester, address,
      enrollmentDate: new Date(), status: "Active", user: user._id,
    });
    user.student = student._id;
    await user.save();
  } catch (err) {
    await User.findByIdAndDelete(user._id); // roll back so no half-created account is left
    throw err;
  }

  await logActivity(user, "Registered new account", "User", `${fullName} (${studentId})`);
  await notifyAdmins("New student registration", `${fullName} (${studentId}) registered`, "registration", "/admin/students");
  res.status(201).json({ success: true, message: "Registration successful. You can now login." });
});

// POST /api/auth/login  (public, rate limited)
const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body || {};
  if (!isEmail(email) || typeof password !== "string" || !password) {
    throw httpError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");
  const ok = user
    ? await user.comparePassword(password)
    : (await bcrypt.compare(password, DUMMY_HASH), false);
  if (!user || !ok) throw httpError(401, "Invalid email or password");
  if (!user.isActive) throw httpError(403, "Your account is deactivated. Contact the administrator");

  sendTokenCookie(res, user._id, rememberMe === true);
  user.lastLogin = new Date();
  await user.save();
  await logActivity(user, "Logged in", "Auth");

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: user.toSafeJSON(),
    redirectTo: user.role === "admin" ? "/admin/dashboard" : "/student/dashboard",
  });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

// GET /api/auth/me  (logged in) - used by React to restore the session
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: req.user.toSafeJSON() });
});

// POST /api/auth/forgot-password (public, rate limited)
// Always returns the same message, so nobody can learn which emails are registered.
const forgotPassword = asyncHandler(async (req, res) => {
  const email = String((req.body || {}).email || "").trim().toLowerCase();
  if (!isEmail(email)) throw httpError(400, "Enter a valid email address");

  const generic = "If an account with that email exists, a password reset link has been sent.";
  const user = await User.findOne({ email, isActive: true });
  if (user) {
    const { raw, hash } = createResetToken();
    user.resetPasswordToken = hash;                              // only the hash is stored
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // valid for 30 minutes
    await user.save();
    const link = `${process.env.FRONTEND_URL || process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${raw}`;
    // No email service in this mini project: the link is printed in the BACKEND terminal.
    // In a real system, send this link by email (e.g. with Nodemailer) instead.
    console.log(`\n[PASSWORD RESET] Link for ${email} (valid 30 minutes):\n${link}\n`);
    await logActivity(user, "Requested password reset", "Auth");
  }
  res.status(200).json({ success: true, message: generic });
});

// POST /api/auth/reset-password/:token (public, rate limited)
const resetPassword = asyncHandler(async (req, res) => {
  const { password, confirmPassword } = req.body || {};
  const problem = passwordProblem(password);
  if (problem) throw httpError(400, problem);
  if (password !== confirmPassword) throw httpError(400, "Passwords do not match");

  const user = await User.findOne({
    resetPasswordToken: hashToken(req.params.token),
    resetPasswordExpires: { $gt: new Date() },
  }).select("+resetPasswordToken +resetPasswordExpires");
  if (!user) throw httpError(400, "Reset link is invalid or has expired");

  user.password = password; // hashed automatically in the model
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  await logActivity(user, "Reset password", "Auth");
  res.status(200).json({ success: true, message: "Password reset successful. You can now login." });
});

// PUT /api/auth/change-password (logged in)
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body || {};
  if (!currentPassword) throw httpError(400, "Current password is required");
  const problem = passwordProblem(newPassword);
  if (problem) throw httpError(400, problem);
  if (newPassword !== confirmPassword) throw httpError(400, "New passwords do not match");

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) throw httpError(400, "Current password is incorrect");
  if (currentPassword === newPassword) throw httpError(400, "New password must be different from the current password");

  user.password = newPassword;
  await user.save();
  await logActivity(user, "Changed password", "Auth");
  res.status(200).json({ success: true, message: "Password changed successfully" });
});

module.exports = { register, login, logout, getMe, forgotPassword, resetPassword, changePassword };
