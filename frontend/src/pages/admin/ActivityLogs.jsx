import { useEffect, useState } from "react";
import Pagination from "../../components/Pagination.jsx";
import { getActivityLogs } from "../../services/adminService.js";
import { fmtDateTime } from "../../utils/format.js";

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getActivityLogs({ keyword, page, limit: 15 })
        .then((r) => { setLogs(r.data); setPagination(r.pagination); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [keyword, page]);

  return (
    <div>
      <div className="page-head"><h2>Activity Logs</h2><p>A record of important actions in the system</p></div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card">
        <input className="input" placeholder="Search by user, action or details..." value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }} />
      </div>
      <div className="card">
        {loading ? <div className="loader">Loading activity...</div> : logs.length === 0 ? <div className="empty">No activity recorded yet.</div> : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>When</th><th>User</th><th>Role</th><th>Action</th><th>Details</th></tr></thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l._id}>
                      <td data-label="When">{fmtDateTime(l.createdAt)}</td>
                      <td data-label="User">{l.userName}</td>
                      <td data-label="Role">{l.role ? <span className={`badge ${l.role === "admin" ? "badge-navy" : "badge-sky"}`}>{l.role}</span> : "—"}</td>
                      <td data-label="Action"><b>{l.action}</b></td>
                      <td data-label="Details">{l.details || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
