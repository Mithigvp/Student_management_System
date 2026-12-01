import { useEffect, useState } from "react";
import Pagination from "../../components/Pagination.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getUsers, setUserStatus } from "../../services/adminService.js";

const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

export default function ManageUsers() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({ keyword: "", role: "", status: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [target, setTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getUsers({ ...filters, page, limit: 10 })
        .then((r) => { setUsers(r.data); setPagination(r.pagination); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page, reload]);

  const set = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };

  const confirm = async () => {
    setSaving(true);
    try {
      const res = await setUserStatus(target.id, !target.isActive);
      toast.success(res.message);
      setReload((n) => n + 1);
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); setTarget(null); }
  };

  return (
    <div>
      <div className="page-head"><h2>Manage Users</h2><p>Activate or deactivate user accounts. Deactivated users cannot login.</p></div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card filter-bar users-filter">
        <input className="input search-input" placeholder="Search by name or email..." value={filters.keyword} onChange={set("keyword")} />
        <select className="input" value={filters.role} onChange={set("role")}>
          <option value="">All Roles</option><option value="admin">Admin</option><option value="student">Student</option>
        </select>
        <select className="input" value={filters.status} onChange={set("status")}>
          <option value="">All Status</option><option value="active">Active</option><option value="inactive">Deactivated</option>
        </select>
        <button className="btn btn-light" onClick={() => { setFilters({ keyword: "", role: "", status: "" }); setPage(1); }}>Clear Filters</button>
      </div>
      <div className="card">
        {loading ? <div className="loader">Loading users...</div> : users.length === 0 ? <div className="empty">No users found.</div> : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Student ID</th><th>Last Login</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td data-label="Name"><div className="person"><span className="avatar sm">{u.name.charAt(0).toUpperCase()}</span>{u.name}</div></td>
                      <td data-label="Email">{u.email}</td>
                      <td data-label="Role"><span className={`badge ${u.role === "admin" ? "badge-navy" : "badge-sky"}`}>{u.role}</span></td>
                      <td data-label="Student ID">{u.student?.studentId || "—"}</td>
                      <td data-label="Last Login">{fmt(u.lastLogin)}</td>
                      <td data-label="Joined">{fmt(u.createdAt)}</td>
                      <td data-label="Status"><span className={`badge ${u.isActive ? "badge-green" : "badge-red"}`}>{u.isActive ? "Active" : "Deactivated"}</span></td>
                      <td data-label="Actions">
                        {u.id === me.id ? <span className="muted small-text">This is you</span> : (
                          <button className={`btn btn-sm ${u.isActive ? "btn-danger" : "btn-success"}`} onClick={() => setTarget(u)}>
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPage={setPage} />
          </>
        )}
      </div>
      <ConfirmDialog
        open={!!target}
        title={target?.isActive ? "Deactivate account" : "Activate account"}
        message={target ? `${target.isActive ? "Deactivate" : "Activate"} the account of ${target.name} (${target.email})?` : ""}
        confirmLabel={target?.isActive ? "Deactivate" : "Activate"} loadingLabel="Saving..." danger={!!target?.isActive}
        onConfirm={confirm} onCancel={() => setTarget(null)} loading={saving}
      />
    </div>
  );
}
