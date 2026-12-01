import { useEffect, useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getUnreadCount } from "../services/portalService.js";

// Shared shell for the Admin and Student areas: sidebar + top bar (bell, user, logout)
export default function DashboardLayout({ links, subtitle, notificationsPath, profilePath }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Refresh the bell badge on every page change
  useEffect(() => {
    getUnreadCount().then((r) => setUnread(r.unreadCount)).catch(() => {});
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <div className="app dash">
      <Sidebar links={links} open={open} onClose={() => setOpen(false)} subtitle={subtitle} />
      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <div className="topbar-title">Welcome, <b>{user?.name}</b></div>
          <Link to={notificationsPath} className="bell" aria-label="Notifications" title="Notifications">
            🔔{unread > 0 && <span className="bell-badge">{unread > 99 ? "99+" : unread}</span>}
          </Link>
          <Link to={profilePath} className="user-chip" title="My profile">
            <span className="avatar sm">{user?.name?.charAt(0).toUpperCase()}</span>
            <span className="user-chip-text"><b>{user?.name}</b><small>{user?.role}</small></span>
          </Link>
          <button className="btn btn-light btn-sm" onClick={handleLogout}>Logout</button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
