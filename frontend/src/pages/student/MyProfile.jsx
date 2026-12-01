import ProfileEditor from "../../components/ProfileEditor.jsx";

export default function MyProfile() {
  return (
    <div>
      <div className="page-head"><h2>My Profile</h2><p>Your personal information. You can update your phone, address and date of birth.</p></div>
      <ProfileEditor changePasswordPath="/student/change-password" />
    </div>
  );
}
