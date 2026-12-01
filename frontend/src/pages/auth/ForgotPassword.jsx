import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../services/authService.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }
    setLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      setMessage(res.message); // the same message is shown whether the account exists or not
      toast.success("Request submitted");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <div className="auth-head">
          <span className="brand-logo big">SMS</span>
          <h2>Forgot password?</h2>
          <p className="muted">Enter your email and we will send a reset link.</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        <div className="form-group">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>{loading ? "Sending..." : "Send reset link"}</button>
        <p className="auth-foot"><Link to="/login" className="link">← Back to login</Link></p>
      </form>
    </div>
  );
}
