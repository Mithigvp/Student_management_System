import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth, homePathFor } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Public website navigation bar (Home / About / Contact + Login / Register or Dashboard / Logout)
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const handleLogout = async () => {
    close();
    await logout();
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" onClick={close}>
        <span className="brand-logo">SMS</span>
        <span className="brand-text">Student Management</span>
      </Link>

      <nav className={`navbar-links ${open ? "show" : ""}`}>
        <NavLink to="/" end onClick={close} className={({ isActive }) => `top-link ${isActive ? "active" : ""}`}>Home</NavLink>
        <NavLink to="/about" onClick={close} className={({ isActive }) => `top-link ${isActive ? "active" : ""}`}>About</NavLink>
        <NavLink to="/contact" onClick={close} className={({ isActive }) => `top-link ${isActive ? "active" : ""}`}>Contact</NavLink>
        <span className="nav-spacer" />
        {user ? (
          <>
            <Link to={homePathFor(user)} onClick={close} className="btn btn-primary btn-sm nav-btn">My Dashboard</Link>
            <button className="btn btn-light btn-sm nav-btn" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={close} className="btn btn-light btn-sm nav-btn">Login</Link>
            <Link to="/register" onClick={close} className="btn btn-primary btn-sm nav-btn">Register</Link>
          </>
        )}
      </nav>

      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">
        {open ? "✕" : "☰"}
      </button>
    </header>
  );
}
