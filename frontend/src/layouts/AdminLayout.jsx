import DashboardLayout from "./DashboardLayout.jsx";

const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/admin/students", label: "Manage Students", icon: "🎓", end: false },
  { to: "/admin/users", label: "Manage Users", icon: "👥" },
  { to: "/admin/courses", label: "Manage Courses", icon: "📚" },
  { to: "/admin/departments", label: "Departments", icon: "🏛️" },
  { to: "/admin/announcements", label: "Announcements", icon: "📢" },
  { to: "/admin/messages", label: "Contact Messages", icon: "✉️" },
  { to: "/admin/reports", label: "Reports", icon: "📈" },
  { to: "/admin/activity", label: "Activity Logs", icon: "🕒" },
  { to: "/admin/profile", label: "Admin Profile", icon: "👤" },
  { to: "/admin/settings", label: "Settings", icon: "⚙️" },
];

export default function AdminLayout() {
  return <DashboardLayout links={adminLinks} subtitle="Admin Panel" notificationsPath="/admin/notifications" profilePath="/admin/profile" />;
}
