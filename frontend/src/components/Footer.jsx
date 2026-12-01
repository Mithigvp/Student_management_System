import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Student Management System – Full Stack Mini Project</span>
      <span className="footer-links">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
      </span>
    </footer>
  );
}
