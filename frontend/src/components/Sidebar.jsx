import { NavLink, Link } from "react-router-dom";

// Sidebar used by both dashboards. Admin and Student pass different `links`.
// links = [{ to, label, icon, end? }]
export default function Sidebar({ links, open, onClose, subtitle }) {
  return (
    <>
      {open && <div className="overlay" onClick={onClose}></div>}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link to="/" className="side-brand" onClick={onClose}>
          <span className="brand-logo">SMS</span>
          <span>
            <b>Student Manager</b>
            <small>{subtitle}</small>
          </span>
        </Link>
        <nav>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end !== false}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">Full Stack Mini Project</div>
      </aside>
    </>
  );
}
