import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getProfile, updateProfile } from "../services/portalService.js";
import { fmtDate, fmtDateTime, toDateInput } from "../utils/format.js";

// Shared by "Admin Profile" and "My Profile" (student).
// Only permitted fields can be edited: phone, address (+ name for admin, date of birth for student).
// The backend enforces the same rule, so role / email / student ID can never be changed from here.
export default function ProfileEditor({ changePasswordPath }) {
  const { setUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () =>
    getProfile()
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  if (loading) return <div className="loader">Loading profile...</div>;
  if (!profile) return <div className="alert alert-error">{error || "Profile not found"}</div>;

  const { user, student } = profile;
  const isAdmin = user.role === "admin";
  const current = {
    name: user.name,
    phone: student?.phone || user.phone || "",
    address: student?.address || user.address || "",
    dateOfBirth: toDateInput(student?.dateOfBirth),
  };

  const startEdit = () => { setValues(current); setErrors({}); setEditing(true); };
  const handle = (e) => { setValues({ ...values, [e.target.name]: e.target.value }); setErrors({ ...errors, [e.target.name]: "" }); };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = {};
    if (isAdmin && values.name.trim().length < 2) found.name = "Name must be at least 2 characters";
    if (!/^[0-9]{10}$/.test(String(values.phone).trim())) found.phone = "Phone must be exactly 10 digits";
    if (!String(values.address).trim()) found.address = "Address is required";
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = { phone: values.phone.trim(), address: values.address.trim() };
    if (isAdmin) payload.name = values.name.trim();
    if (!isAdmin && values.dateOfBirth) payload.dateOfBirth = values.dateOfBirth;

    setSaving(true);
    try {
      const res = await updateProfile(payload);
      setUser(res.data);              // keeps the name in the top bar up to date
      toast.success(res.message);
      setEditing(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const rows = [
    ["Full Name", user.name],
    ["Email", user.email],
    ["Role", user.role],
    ["Phone", current.phone || "—"],
    ["Gender", student?.gender || user.gender || "—"],
    ...(student ? [
      ["Student ID", student.studentId],
      ["Course", student.course],
      ["Department", student.department],
      ["Semester", student.semester || "—"],
      ["Date of Birth", fmtDate(student.dateOfBirth)],
      ["Enrollment Date", fmtDate(student.enrollmentDate)],
    ] : []),
    ["Address", current.address || "—"],
    ["Account Status", user.isActive ? "Active" : "Deactivated"],
    ["Last Login", fmtDateTime(user.lastLogin)],
    ["Member Since", fmtDate(user.createdAt)],
  ];

  return (
    <div>
      <div className="card">
        <div className="details-top">
          <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div>
            <h3>{user.name}</h3>
            <span className={`badge ${isAdmin ? "badge-navy" : "badge-sky"}`}>{user.role}</span>{" "}
            <span className={`badge ${user.isActive ? "badge-green" : "badge-red"}`}>{user.isActive ? "Active" : "Deactivated"}</span>
          </div>
          <div className="actions" style={{ marginLeft: "auto" }}>
            {!editing && <button className="btn btn-primary" onClick={startEdit}>Edit Profile</button>}
            {changePasswordPath && <Link to={changePasswordPath} className="btn btn-light">Change Password</Link>}
          </div>
        </div>
        <dl className="details-grid">
          {rows.map(([label, value]) => (
            <div key={label} className="details-item"><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </div>

      {editing && (
        <form className="card" onSubmit={submit} noValidate>
          <h3 className="card-title">Edit Profile</h3>
          <p className="muted" style={{ marginBottom: 14 }}>
            You can update the details below. Email, role{isAdmin ? "" : ", student ID, course and department"} can only be changed by an administrator.
          </p>
          <div className="form-grid">
            {isAdmin && (
              <div className="form-group">
                <label htmlFor="name">Full name <span className="req">*</span></label>
                <input id="name" name="name" className={`input ${errors.name ? "input-error" : ""}`} value={values.name} onChange={handle} />
                {errors.name && <small className="error-text">{errors.name}</small>}
              </div>
            )}
            <div className="form-group">
              <label htmlFor="phone">Phone number <span className="req">*</span></label>
              <input id="phone" name="phone" maxLength={10} className={`input ${errors.phone ? "input-error" : ""}`} value={values.phone} onChange={handle} placeholder="10 digit number" />
              {errors.phone && <small className="error-text">{errors.phone}</small>}
            </div>
            {!isAdmin && (
              <div className="form-group">
                <label htmlFor="dateOfBirth">Date of birth</label>
                <input id="dateOfBirth" name="dateOfBirth" type="date" className="input" value={values.dateOfBirth} onChange={handle} />
              </div>
            )}
            <div className="form-group full">
              <label htmlFor="address">Address <span className="req">*</span></label>
              <textarea id="address" name="address" rows="3" className={`input ${errors.address ? "input-error" : ""}`} value={values.address} onChange={handle} />
              {errors.address && <small className="error-text">{errors.address}</small>}
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
            <button type="button" className="btn btn-light" disabled={saving} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
