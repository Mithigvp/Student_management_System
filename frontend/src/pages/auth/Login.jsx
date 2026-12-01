import { useState } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useAuth, homePathFor } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import PasswordInput from "../../components/PasswordInput.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "", rememberMe: false });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged in -> go straight to the dashboard
  if (user) return <Navigate to={homePathFor(user)} replace />;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const found = {};
    if (!values.email.trim()) found.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) found.email = "Enter a valid email address";
    if (!values.password) found.password = "Password is required";
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const res = await login({ email: values.email.trim(), password: values.password, rememberMe: values.rememberMe });
      toast.success(`Welcome back, ${res.data.name}!`);
      // Go back to the page the user wanted only if it belongs to their role area
      const from = location.state?.from;
      const area = res.data.role === "admin" ? "/admin" : "/student";
      navigate(from && from.startsWith(area) ? from : res.redirectTo, { replace: true });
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
          <h2>Welcome back</h2>
          <p className="muted">Login to your account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" value={values.email} onChange={handleChange}
            className={`input ${errors.email ? "input-error" : ""}`} placeholder="you@example.com" />
          {errors.email && <small className="error-text">{errors.email}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <PasswordInput id="password" name="password" value={values.password} onChange={handleChange}
            hasError={!!errors.password} autoComplete="current-password" placeholder="Your password" />
          {errors.password && <small className="error-text">{errors.password}</small>}
        </div>

        <div className="auth-row">
          <label className="check"><input type="checkbox" name="rememberMe" checked={values.rememberMe} onChange={handleChange} /> Remember me</label>
          <Link to="/forgot-password" className="link">Forgot password?</Link>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="auth-foot">New student? <Link to="/register" className="link">Create an account</Link></p>
      </form>
    </div>
  );
}
