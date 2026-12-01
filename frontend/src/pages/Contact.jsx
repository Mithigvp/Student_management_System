import { useState } from "react";
import { sendContactMessage } from "../services/studentService.js";
import { useToast } from "../context/ToastContext.jsx";

const empty = { name: "", email: "", subject: "", message: "" };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = "Name is required";
  if (!v.email.trim()) e.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter a valid email address";
  if (!v.subject.trim()) e.subject = "Subject is required";
  if (!v.message.trim()) e.message = "Message is required";
  else if (v.message.trim().length < 10) e.message = "Message must be at least 10 characters";
  return e;
}

export default function Contact() {
  const toast = useToast();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      const res = await sendContactMessage(values);
      setSuccess(res.message);
      toast.success(res.message);
      setValues(empty);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <h2>Contact Us</h2>
        <p>Have a question or feedback? Send us a message.</p>
      </div>

      <div className="contact-grid">
        <div className="card contact-info">
          <h3>Get in touch</h3>
          <ul>
            <li><span>📧</span><div><b>Email</b><br />studentmanagement@example.com</div></li>
            <li><span>📞</span><div><b>Phone</b><br />+91 00000 00000</div></li>
            <li><span>📍</span><div><b>Address</b><br />Your College Name, City, State</div></li>
            <li><span>🕘</span><div><b>Working hours</b><br />Mon – Sat, 9:00 AM – 5:00 PM</div></li>
          </ul>
          <small className="muted">Replace these placeholder details with your own.</small>
        </div>

        <form className="card form" onSubmit={handleSubmit} noValidate>
          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name">Your Name <span className="req">*</span></label>
              <input id="name" name="name" className={`input ${errors.name ? "input-error" : ""}`} value={values.name} onChange={handleChange} />
              {errors.name && <small className="error-text">{errors.name}</small>}
            </div>
            <div className="form-group">
              <label htmlFor="email">Email <span className="req">*</span></label>
              <input id="email" name="email" type="email" className={`input ${errors.email ? "input-error" : ""}`} value={values.email} onChange={handleChange} />
              {errors.email && <small className="error-text">{errors.email}</small>}
            </div>
            <div className="form-group full">
              <label htmlFor="subject">Subject <span className="req">*</span></label>
              <input id="subject" name="subject" className={`input ${errors.subject ? "input-error" : ""}`} value={values.subject} onChange={handleChange} />
              {errors.subject && <small className="error-text">{errors.subject}</small>}
            </div>
            <div className="form-group full">
              <label htmlFor="message">Message <span className="req">*</span></label>
              <textarea id="message" name="message" rows="5" className={`input ${errors.message ? "input-error" : ""}`} value={values.message} onChange={handleChange} />
              {errors.message && <small className="error-text">{errors.message}</small>}
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? "Sending..." : "Send Message"}
            </button>
            <button type="button" className="btn btn-light" disabled={sending}
              onClick={() => { setValues(empty); setErrors({}); setSuccess(""); setError(""); }}>
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
