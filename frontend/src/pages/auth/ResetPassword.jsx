import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../../services/authService.js";
import { useToast } from "../../context/ToastContext.jsx";
import PasswordInput from "../../components/PasswordInput.jsx";

export default function ResetPassword() {
  const { token } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setValues((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const found = {};
    if (values.password.length < 8) found.password = "Password must be at least 8 characters";
    else if (!/[A-Za-z]/.test(values.password) || !/[0-9]/.test(values.password)) found.password = "Use at least one letter and one number";
    if (values.password !== values.confirmPassword) found.confirmPassword = "Passwords do not match";
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const res = await resetPassword(token, values);
      toast.success(res.message);
      navigate("/login");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <div className="auth-head">
          <span className="brand-logo big">SMS</span>
          <h2>Reset password</h2>
          <p className="muted">Choose a new password for your account.</p>
        </div>
        {error && <div className="alert alert-error">{error} <Link to="/forgot-password" className="link">Request a new link</Link></div>}
        <div className="form-group">
          <label htmlFor="password">New password</label>
          <PasswordInput id="password" name="password" value={values.password} onChange={handleChange} hasError={!!errors.password} autoComplete="new-password" />
          {errors.password && <small className="error-text">{errors.password}</small>}
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm new password</label>
          <PasswordInput id="confirmPassword" name="confirmPassword" value={values.confirmPassword} onChange={handleChange} hasError={!!errors.confirmPassword} autoComplete="new-password" />
          {errors.confirmPassword && <small className="error-text">{errors.confirmPassword}</small>}
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>{loading ? "Saving..." : "Reset password"}</button>
      </form>
    </div>
  );
}
