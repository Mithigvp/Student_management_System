import ProfileEditor from "../../components/ProfileEditor.jsx";

export default function AdminProfile() {
  return (
    <div>
      <div className="page-head"><h2>Admin Profile</h2><p>Your administrator account. You can update your name, phone and address.</p></div>
      <ProfileEditor changePasswordPath="/admin/settings" />
    </div>
  );
}
