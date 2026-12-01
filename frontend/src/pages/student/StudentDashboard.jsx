import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardCard from "../../components/DashboardCard.jsx";
import { getStudentDashboard } from "../../services/portalService.js";
import { fmtDate, fmtDateTime } from "../../utils/format.js";

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getStudentDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading your dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const { user, student, announcements, notifications, unreadCount } = data;
  const active = student.status === "Active";

  return (
    <div>
      <div className="card welcome">
        <div>
          <h2>Welcome, {user.name}!</h2>
          <p>{student.course} · {student.department}</p>
        </div>
        <div className="actions">
          <Link to="/student/profile" className="btn btn-light">Edit Profile</Link>
          <Link to="/student/change-password" className="btn btn-light">Change Password</Link>
        </div>
      </div>

      <div className="stats-grid">
        <DashboardCard title="Student ID" value={student.studentId} icon="🆔" color="blue" />
        <DashboardCard title="Course" value={student.course} icon="📚" color="purple" />
        <DashboardCard title="Department" value={student.department} icon="🏛️" color="blue" />
        <DashboardCard title="Semester" value={student.semester || "—"} icon="🗓️" color="green" />
        <DashboardCard title="Enrollment Date" value={fmtDate(student.enrollmentDate)} icon="📝" color="purple" />
        <DashboardCard title="Account Status" value={active ? "Active" : "Inactive"} icon={active ? "✅" : "⏸️"} color={active ? "green" : "red"} />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Recent Announcements</h3><Link to="/student/announcements" className="link">View all →</Link></div>
          {announcements.length === 0 ? <div className="empty small">No announcements yet</div> : (
            <ul className="list">
              {announcements.map((a) => (
                <li key={a._id}>
                  <span className="dot-state" />
                  <div><b>{a.title}</b><small>{a.content.length > 110 ? `${a.content.slice(0, 110)}…` : a.content}</small></div>
                  <span className="muted small-text">{fmtDate(a.publishDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Notifications {unreadCount > 0 && <span className="badge badge-sky">{unreadCount} new</span>}</h3>
            <Link to="/student/notifications" className="link">View all →</Link>
          </div>
          {notifications.length === 0 ? <div className="empty small">No notifications</div> : (
            <ul className="list">
              {notifications.map((n) => (
                <li key={n._id}>
                  <span className={`dot-state ${n.read ? "" : "unread"}`} />
                  <div><b>{n.title}</b><small>{n.message}</small></div>
                  <span className="muted small-text">{fmtDateTime(n.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
