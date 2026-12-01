import { Link } from "react-router-dom";
import { useAuth, homePathFor } from "../context/AuthContext.jsx";

const features = [
  { icon: "🔐", title: "Secure Login", text: "Separate Admin and Student accounts with JWT login and hashed passwords." },
  { icon: "🔍", title: "Search, Filter & Export", text: "Find students quickly, sort, paginate and export records to CSV." },
  { icon: "📚", title: "Courses & Departments", text: "Admins manage courses and departments and assign students to them." },
  { icon: "📢", title: "Announcements", text: "Publish notices to all students, or to one course or department." },
];

const steps = [
  ["1", "Register", "Students create an account with their Student ID and course."],
  ["2", "Manage", "Admins manage students, courses, departments and messages."],
  ["3", "Stay informed", "Students see their profile, announcements and notifications."],
];

export default function Home() {
  const { user } = useAuth();
  return (
    <div>
      <section className="hero">
        <div className="hero-text">
          <span className="hero-tag">College Management System</span>
          <h1>Manage your college, simply.</h1>
          <p>
            A modern web application built with React, Node.js, Express and MongoDB for managing students,
            courses, departments, announcements and more, with separate dashboards for Admins and Students.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link to={homePathFor(user)} className="btn btn-primary btn-lg">Go to My Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary btn-lg">Login</Link>
                <Link to="/register" className="btn btn-light btn-lg">Student Registration</Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-card"><span>🎓</span><b>Students</b><small>Stored in MongoDB</small></div>
          <div className="hero-card shift"><span>🛡️</span><b>Role based</b><small>Admin and Student access</small></div>
        </div>
      </section>

      <section>
        <h2 className="section-title">What you can do</h2>
        <div className="feature-grid">
          {features.map((f) => (
            <div key={f.title} className="card feature">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">How it works</h2>
        <div className="steps">
          {steps.map(([n, t, d]) => (
            <div key={n} className="card step">
              <span className="step-num">{n}</span>
              <div><h3>{t}</h3><p>{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="cta card">
        <h2>Have a question?</h2>
        <p>Send us a message and the administrator will read it.</p>
        <div className="hero-actions center">
          <Link to="/contact" className="btn btn-primary btn-lg">Contact Us</Link>
          <Link to="/about" className="btn btn-light btn-lg">About the Project</Link>
        </div>
      </section>
    </div>
  );
}
