import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardCard from "../../components/DashboardCard.jsx";
import { BarChart, ColumnChart, DonutChart } from "../../components/Charts.jsx";
import { getAdminStats } from "../../services/adminService.js";
import { getNotifications } from "../../services/portalService.js";

const fmt = (d) => new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAdminStats(), getNotifications({ limit: 5 })])
      .then(([s, n]) => { setStats(s.data); setNotifications(n.data); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  const { cards, charts, recentStudents, latestMessages, recentActivities } = stats;

  return (
    <div>
      <div className="page-head">
        <h2>Admin Dashboard</h2>
        <p>Live statistics from the MongoDB database</p>
      </div>

      <div className="stats-grid">
        <DashboardCard title="Total Students" value={cards.totalStudents} icon="🎓" color="blue" />
        <DashboardCard title="Active Students" value={cards.activeStudents} icon="✅" color="green" />
        <DashboardCard title="Inactive Students" value={cards.inactiveStudents} icon="⏸️" color="red" />
        <DashboardCard title="Total Courses" value={cards.totalCourses} icon="📚" color="purple" />
        <DashboardCard title="Total Departments" value={cards.totalDepartments} icon="🏛️" color="blue" />
        <DashboardCard title="New Registrations" value={cards.newRegistrations} icon="🆕" color="green" note="Last 30 days" />
        <DashboardCard title="Contact Messages" value={cards.totalMessages} icon="✉️" color="purple" note={`${cards.unreadMessages} unread`} />
      </div>

      <div className="card quick">
        <h3>Quick Actions</h3>
        <div className="actions">
          <Link to="/admin/students/add" className="btn btn-primary">+ Add Student</Link>
          <Link to="/admin/courses" className="btn btn-light">Manage Courses</Link>
          <Link to="/admin/departments" className="btn btn-light">Manage Departments</Link>
          <Link to="/admin/announcements" className="btn btn-light">New Announcement</Link>
          <Link to="/admin/messages" className="btn btn-light">View Messages</Link>
          <Link to="/admin/reports" className="btn btn-light">Reports</Link>
        </div>
      </div>

      <div className="grid-2">
        <div className="card"><h3 className="card-title">Students by Course</h3><BarChart data={charts.byCourse} /></div>
        <div className="card"><h3 className="card-title">Students by Department</h3><BarChart data={charts.byDepartment} /></div>
        <div className="card"><h3 className="card-title">Active vs Inactive Students</h3><DonutChart data={charts.activeInactive} /></div>
        <div className="card"><h3 className="card-title">Monthly Student Registrations</h3><ColumnChart data={charts.monthly} /></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Recently Registered Students</h3><Link to="/admin/students" className="link">View all →</Link></div>
          {recentStudents.length === 0 ? <div className="empty small">No students yet</div> : (
            <ul className="list">
              {recentStudents.map((s) => (
                <li key={s._id}>
                  <span className="avatar sm">{s.fullName.charAt(0).toUpperCase()}</span>
                  <div><Link className="link" to={`/admin/students/${s._id}`}>{s.fullName}</Link><small>{s.studentId} · {s.course}</small></div>
                  <span className="muted small-text">{fmt(s.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-head"><h3>Latest Contact Messages</h3><Link to="/admin/messages" className="link">View all →</Link></div>
          {latestMessages.length === 0 ? <div className="empty small">No messages yet</div> : (
            <ul className="list">
              {latestMessages.map((m) => (
                <li key={m._id}>
                  <span className={`dot-state ${m.read ? "" : "unread"}`} />
                  <div><b>{m.subject}</b><small>{m.name} · {m.email}</small></div>
                  <span className="muted small-text">{fmt(m.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-head"><h3>Recent Activities</h3><Link to="/admin/activity" className="link">View all →</Link></div>
          {recentActivities.length === 0 ? <div className="empty small">No activity yet</div> : (
            <ul className="list">
              {recentActivities.map((a) => (
                <li key={a._id}>
                  <span className="dot-state" />
                  <div><b>{a.action}</b><small>{a.userName}{a.details ? ` · ${a.details}` : ""}</small></div>
                  <span className="muted small-text">{fmt(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-head"><h3>Notifications</h3><Link to="/admin/notifications" className="link">View all →</Link></div>
          {notifications.length === 0 ? <div className="empty small">No notifications</div> : (
            <ul className="list">
              {notifications.map((n) => (
                <li key={n._id}>
                  <span className={`dot-state ${n.read ? "" : "unread"}`} />
                  <div><b>{n.title}</b><small>{n.message}</small></div>
                  <span className="muted small-text">{fmt(n.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
