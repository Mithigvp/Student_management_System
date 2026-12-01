import DashboardLayout from "./DashboardLayout.jsx";

const studentLinks = [
  { to: "/student/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/student/profile", label: "My Profile", icon: "👤" },
  { to: "/student/academic-details", label: "Academic Details", icon: "🎓" },
  { to: "/student/announcements", label: "Announcements", icon: "📢" },
  { to: "/student/notifications", label: "Notifications", icon: "🔔" },
  { to: "/student/change-password", label: "Change Password", icon: "🔑" },
];

export default function StudentLayout() {
  return <DashboardLayout links={studentLinks} subtitle="Student Portal" notificationsPath="/student/notifications" profilePath="/student/profile" />;
}
