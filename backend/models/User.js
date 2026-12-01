const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, minlength: [2, "Name must be at least 2 characters"] },
    email: {
      type: String, required: [true, "Email is required"], unique: true, trim: true, lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    phone: { type: String, trim: true, match: [/^[0-9]{10}$/, "Phone number must be exactly 10 digits"] },
    address: { type: String, trim: true },
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    // Password hash only. select:false means it is never returned unless asked for.
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "student"], default: "student" },
    isActive: { type: Boolean, default: true },
    // Link to the student record (only for role = student)
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
    // Password reset: only a HASH of the token is stored
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

// Hash the password automatically whenever it is set or changed (plain text is never stored)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Safe object to send to the browser (no password, no reset token)
userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    address: this.address,
    gender: this.gender,
    role: this.role,
    isActive: this.isActive,
    student: this.student,
    lastLogin: this.lastLogin,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema, "users");
