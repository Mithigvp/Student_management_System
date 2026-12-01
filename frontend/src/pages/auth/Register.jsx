import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth, homePathFor } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { registerAccount, getPublicCourses } from "../../services/authService.js";
import PasswordInput from "../../components/PasswordInput.jsx";
import { SEMESTERS } from "../../components/StudentForm.jsx";

const empty = {
  fullName: "", email: "", phone: "", password: "", confirmPassword: "", gender: "",
  studentId: "", course: "", department: "", semester: "", address: "", acceptTerms: false,
};

function validate(v) {
  const e = {};
  if (!v.fullName.trim()) e.fullName = "Full name is required";
  else if (v.fullName.trim().length < 2) e.fullName = "Name must be at least 2 characters";
  if (!v.email.trim()) e.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter a valid email address";
  if (!v.phone.trim()) e.phone = "Phone number is required";
  else if (!/^[0-9]{10}$/.test(v.phone.trim())) e.phone = "Phone must be exactly 10 digits";
  if (!v.password) e.password = "Password is required";
  else if (v.password.length < 8) e.password = "Password must be at least 8 characters";
  else if (!/[A-Za-z]/.test(v.password) || !/[0-9]/.test(v.password)) e.password = "Use at least one letter and one number";
  if (!v.confirmPassword) e.confirmPassword = "Please confirm your password";
  else if (v.password !== v.confirmPassword) e.confirmPassword = "Passwords do not match";
  if (!v.gender) e.gender = "Please select a gender";
  if (!v.studentId.trim()) e.studentId = "Student ID is required";
  if (!v.course) e.course = "Please select a course";
  if (!v.department) e.department = "Department is required";
  if (!v.semester) e.semester = "Please select a semester";
  if (!v.address.trim()) e.address = "Address is required";
  if (!v.acceptTerms) e.acceptTerms = "You must accept the terms and conditions";
  return e;
}

export default function Register() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    getPublicCourses().then((r) => setCourses(r.data)).catch((err) => setError(err.message));
  }, []);

  if (user) return <Navigate to={homePathFor(user)} replace />;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((p) => {
      const next = { ...p, [name]: type === "checkbox" ? checked : value };
      if (name === "course") {
        const c = courses.find((x) => x.name === value);
        next.department = c && c.department ? c.department.name : "";
      }
      return next;
    });
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      // NOTE: no role is sent. The server always creates a Student account.
      const res = await registerAccount({
        ...values, fullName: values.fullName.trim(), email: values.email.trim(),
        phone: values.phone.trim(), studentId: values.studentId.trim(),
      });
      toast.success(res.message);
      navigate("/login");
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setLoading(false);
    }
  };

  const input = (name, label, type = "text", extra = {}) => (
    <div className="form-group">
      <label htmlFor={name}>{label} <span className="req">*</span></label>
      <input id={name} name={name} type={type} value={values[name]} onChange={handleChange}
        className={`input ${errors[name] ? "input-error" : ""}`} {...extra} />
      {errors[name] && <small className="error-text">{errors[name]}</small>}
    </div>
  );

  return (
    <div className="auth-wrap">
      <form className="card auth-card wide" onSubmit={handleSubmit} noValidate>
        <div className="auth-head">
          <span className="brand-logo big">SMS</span>
          <h2>Student Registration</h2>
          <p className="muted">Create your student account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {courses.length === 0 && !error && (
          <div className="alert alert-info">No courses are available yet. Please ask the administrator to add courses before registering.</div>
        )}

        <div className="form-grid">
          {input("fullName", "Full Name", "text", { placeholder: "e.g. Rahul Sharma", autoComplete: "name" })}
          {input("email", "Email Address", "email", { placeholder: "you@example.com", autoComplete: "email" })}
          {input("phone", "Phone Number", "tel", { placeholder: "10 digit number", maxLength: 10 })}
          {input("studentId", "Student ID", "text", { placeholder: "e.g. STU001" })}

          <div className="form-group">
            <label htmlFor="password">Password <span className="req">*</span></label>
            <PasswordInput id="password" name="password" value={values.password} onChange={handleChange}
              hasError={!!errors.password} autoComplete="new-password" placeholder="8+ characters, letters and numbers" />
            {errors.password && <small className="error-text">{errors.password}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password <span className="req">*</span></label>
            <PasswordInput id="confirmPassword" name="confirmPassword" value={values.confirmPassword} onChange={handleChange}
              hasError={!!errors.confirmPassword} autoComplete="new-password" placeholder="Re-enter password" />
            {errors.confirmPassword && <small className="error-text">{errors.confirmPassword}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="gender">Gender <span className="req">*</span></label>
            <select id="gender" name="gender" value={values.gender} onChange={handleChange} className={`input ${errors.gender ? "input-error" : ""}`}>
              <option value="">Select gender</option>
              <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
            </select>
            {errors.gender && <small className="error-text">{errors.gender}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="semester">Semester <span className="req">*</span></label>
            <select id="semester" name="semester" value={values.semester} onChange={handleChange} className={`input ${errors.semester ? "input-error" : ""}`}>
              <option value="">Select semester</option>
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.semester && <small className="error-text">{errors.semester}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="course">Course <span className="req">*</span></label>
            <select id="course" name="course" value={values.course} onChange={handleChange} className={`input ${errors.course ? "input-error" : ""}`}>
              <option value="">Select course</option>
              {courses.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>
            {errors.course && <small className="error-text">{errors.course}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="department">Department <span className="req">*</span></label>
            <input id="department" name="department" value={values.department} readOnly placeholder="Filled automatically from the course"
              className={`input ${errors.department ? "input-error" : ""}`} />
            {errors.department && <small className="error-text">{errors.department}</small>}
          </div>

          <div className="form-group full">
            <label htmlFor="address">Address <span className="req">*</span></label>
            <textarea id="address" name="address" rows="3" value={values.address} onChange={handleChange}
              className={`input ${errors.address ? "input-error" : ""}`} placeholder="Full address" />
            {errors.address && <small className="error-text">{errors.address}</small>}
          </div>
        </div>

        <label className="check terms">
          <input type="checkbox" name="acceptTerms" checked={values.acceptTerms} onChange={handleChange} />
          I accept the terms and conditions and agree that my details are stored for college records.
        </label>
        {errors.acceptTerms && <small className="error-text">{errors.acceptTerms}</small>}

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>
        <p className="auth-foot">Already have an account? <Link to="/login" className="link">Login</Link></p>
      </form>
    </div>
  );
}
