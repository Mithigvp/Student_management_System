import ChangePasswordForm from "../../components/ChangePasswordForm.jsx";

export default function ChangePassword() {
  return (
    <div>
      <div className="page-head"><h2>Change Password</h2><p>Use a strong password you do not use anywhere else.</p></div>
      <div style={{ maxWidth: 520 }}><ChangePasswordForm /></div>
    </div>
  );
}
