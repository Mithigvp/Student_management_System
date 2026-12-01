import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicLayout from "./layouts/PublicLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import StudentLayout from "./layouts/StudentLayout.jsx";

// Public pages
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import Students from "./pages/admin/Students.jsx";
import AddStudent from "./pages/admin/AddStudent.jsx";
import EditStudent from "./pages/admin/EditStudent.jsx";
import StudentDetails from "./pages/admin/StudentDetails.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import ManageCourses from "./pages/admin/ManageCourses.jsx";
import ManageDepartments from "./pages/admin/ManageDepartments.jsx";
import Announcements from "./pages/admin/Announcements.jsx";
import ContactMessages from "./pages/admin/ContactMessages.jsx";
import Reports from "./pages/admin/Reports.jsx";
import ActivityLogs from "./pages/admin/ActivityLogs.jsx";
import AdminProfile from "./pages/admin/AdminProfile.jsx";
import Settings from "./pages/admin/Settings.jsx";

// Student pages
import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import MyProfile from "./pages/student/MyProfile.jsx";
import AcademicDetails from "./pages/student/AcademicDetails.jsx";
import StudentAnnouncements from "./pages/student/StudentAnnouncements.jsx";
import Notifications from "./pages/Notifications.jsx";
import ChangePassword from "./pages/student/ChangePassword.jsx";

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<Students />} />
          <Route path="/admin/students/add" element={<AddStudent />} />
          <Route path="/admin/students/:id" element={<StudentDetails />} />
          <Route path="/admin/students/:id/edit" element={<EditStudent />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/courses" element={<ManageCourses />} />
          <Route path="/admin/departments" element={<ManageDepartments />} />
          <Route path="/admin/announcements" element={<Announcements />} />
          <Route path="/admin/messages" element={<ContactMessages />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/activity" element={<ActivityLogs />} />
          <Route path="/admin/notifications" element={<Notifications />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Student-only routes */}
      <Route element={<ProtectedRoute role="student" />}>
        <Route element={<StudentLayout />}>
          <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/profile" element={<MyProfile />} />
          <Route path="/student/academic-details" element={<AcademicDetails />} />
          <Route path="/student/announcements" element={<StudentAnnouncements />} />
          <Route path="/student/notifications" element={<Notifications />} />
          <Route path="/student/change-password" element={<ChangePassword />} />
        </Route>
      </Route>

      <Route path="*" element={<PublicLayout />}>
        <Route path="*" element={<div className="empty">Page not found</div>} />
      </Route>
    </Routes>
  );
}
