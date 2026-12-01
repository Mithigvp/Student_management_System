import { useState } from "react";
import PasswordInput from "./PasswordInput.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { changePassword } from "../services/authService.js";

const empty = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Used by the Student "Change Password" page and the Admin "Settings" page
export default function ChangePasswordForm() {
  const toast = useToast();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handle = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const e = {};
    if (!values.currentPassword) e.currentPassword = "Current password is required";
    if (values.newPassword.length < 8) e.newPassword = "Password must be at least 8 characters";
    else if (!/[A-Za-z]/.test(values.newPassword) || !/[0-9]/.test(values.newPassword)) e.newPassword = "Password must contain a letter and a number";
    else if (values.newPassword === values.currentPassword) e.newPassword = "New password must be different from the current one";
    if (!values.confirmPassword) e.confirmPassword = "Please confirm the new password";
    else if (values.confirmPassword !== values.newPassword) e.confirmPassword = "Passwords do not match";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setError("");
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const res = await changePassword(values);
      toast.success(res.message);
      setValues(empty);
    } catch (err) {
      setError(err.message); // e.g. "Current password is incorrect"
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={submit} noValidate>
      <h3 className="card-title">Change Password</h3>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="form-group">
        <label htmlFor="currentPassword">Current password <span className="req">*</span></label>
        <PasswordInput id="currentPassword" name="currentPassword" value={values.currentPassword} onChange={handle} hasError={!!errors.currentPassword} autoComplete="current-password" />
        {errors.currentPassword && <small className="error-text">{errors.currentPassword}</small>}
      </div>
      <div className="form-group">
        <label htmlFor="newPassword">New password <span className="req">*</span></label>
        <PasswordInput id="newPassword" name="newPassword" value={values.newPassword} onChange={handle} hasError={!!errors.newPassword} autoComplete="new-password" placeholder="At least 8 characters, letters and numbers" />
        {errors.newPassword && <small className="error-text">{errors.newPassword}</small>}
      </div>
      <div className="form-group">
        <label htmlFor="confirmPassword">Confirm new password <span className="req">*</span></label>
        <PasswordInput id="confirmPassword" name="confirmPassword" value={values.confirmPassword} onChange={handle} hasError={!!errors.confirmPassword} autoComplete="new-password" />
        {errors.confirmPassword && <small className="error-text">{errors.confirmPassword}</small>}
      </div>
      <div className="form-actions">
        <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Update Password"}</button>
        <button type="button" className="btn btn-light" disabled={saving} onClick={() => { setValues(empty); setErrors({}); setError(""); }}>Reset</button>
      </div>
    </form>
  );
}
