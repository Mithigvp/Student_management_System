import { useNavigate, Link } from "react-router-dom";
import ChangePasswordForm from "../../components/ChangePasswordForm.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { fmtDateTime } from "../../utils/format.js";

export default function Settings() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <div>
      <div className="page-head"><h2>Settings</h2><p>Account security and session</p></div>

      <div className="grid-2">
        <div>
          <ChangePasswordForm />
        </div>
        <div>
          <div className="card">
            <h3 className="card-title">Account</h3>
            <dl className="details-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div className="details-item"><dt>Name</dt><dd>{user.name}</dd></div>
              <div className="details-item"><dt>Email</dt><dd>{user.email}</dd></div>
              <div className="details-item"><dt>Role</dt><dd style={{ textTransform: "capitalize" }}>{user.role}</dd></div>
              <div className="details-item"><dt>Status</dt><dd>{user.isActive ? "Active" : "Deactivated"}</dd></div>
              <div className="details-item"><dt>Last login</dt><dd>{fmtDateTime(user.lastLogin)}</dd></div>
            </dl>
            <p className="mt"><Link to="/admin/profile" className="link">Edit my profile →</Link></p>
          </div>

          <div className="card">
            <h3 className="card-title">Session</h3>
            <p className="muted" style={{ marginBottom: 14 }}>
              Your login is stored in a secure HTTP-only cookie. Log out to end this session on this device.
            </p>
            <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>
    </div>
  );
}
