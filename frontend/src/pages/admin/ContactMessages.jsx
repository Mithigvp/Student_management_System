import { useEffect, useState, useCallback } from "react";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Pagination from "../../components/Pagination.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getMessages, getMessage, markMessageRead, deleteMessage } from "../../services/adminService.js";
import { fmtDateTime } from "../../utils/format.js";

export default function ContactMessages() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filters, setFilters] = useState({ keyword: "", read: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getMessages({ ...filters, page, limit: 10 })
        .then((r) => { setMessages(r.data); setPagination(r.pagination); setUnreadCount(r.unreadCount); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page, reload]);

  const refresh = useCallback(() => setReload((n) => n + 1), []);
  const set = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };

  // Opening a message shows it in full and marks it as read
  const open = async (m) => {
    try {
      const r = await getMessage(m._id);
      setView(r.data);
      if (!r.data.read) {
        await markMessageRead(m._id);
        setView({ ...r.data, read: true });
        refresh();
      }
    } catch (err) { toast.error(err.message); }
  };

  const markRead = async (m) => {
    try { const r = await markMessageRead(m._id); toast.success(r.message); refresh(); }
    catch (err) { toast.error(err.message); }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const r = await deleteMessage(toDelete._id);
      toast.success(r.message);
      if (messages.length === 1 && page > 1) setPage(page - 1);
      if (view && view._id === toDelete._id) setView(null);
      refresh();
    } catch (err) { toast.error(err.message); }
    finally { setDeleting(false); setToDelete(null); }
  };

  return (
    <div>
      <div className="page-head"><h2>Contact Messages</h2><p>{pagination ? pagination.total : 0} message(s) · {unreadCount} unread</p></div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card filter-bar users-filter">
        <input className="input" placeholder="Search by name, email or subject..." value={filters.keyword} onChange={set("keyword")} />
        <select className="input" value={filters.read} onChange={set("read")}>
          <option value="">All Messages</option><option value="false">Unread</option><option value="true">Read</option>
        </select>
        <span />
        <button className="btn btn-light" onClick={() => { setFilters({ keyword: "", read: "" }); setPage(1); }}>Clear Filters</button>
      </div>
      <div className="card">
        {loading ? <div className="loader">Loading messages...</div> : messages.length === 0 ? <div className="empty">No messages found.</div> : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th></th><th>From</th><th>Subject</th><th>Received</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {messages.map((m) => (
                    <tr key={m._id} className={m.read ? "" : "unread-row"}>
                      <td data-label=""><span className={`dot-state ${m.read ? "" : "unread"}`} /></td>
                      <td data-label="From"><b>{m.name}</b><br /><small className="muted">{m.email}</small></td>
                      <td data-label="Subject">{m.subject}</td>
                      <td data-label="Received">{fmtDateTime(m.createdAt)}</td>
                      <td data-label="Status"><span className={`badge ${m.read ? "badge-gray" : "badge-sky"}`}>{m.read ? "Read" : "Unread"}</span></td>
                      <td data-label="Actions">
                        <div className="actions">
                          <button className="btn btn-sm btn-info" onClick={() => open(m)}>Read</button>
                          {!m.read && <button className="btn btn-sm btn-light" onClick={() => markRead(m)}>Mark as read</button>}
                          <button className="btn btn-sm btn-danger" onClick={() => setToDelete(m)}>Delete</button>
                        </div>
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

      {view && (
        <Modal title={view.subject} onClose={() => setView(null)}>
          <p><b>From:</b> {view.name} &lt;<a className="link" href={`mailto:${view.email}`}>{view.email}</a>&gt;</p>
          <p><b>Received:</b> {fmtDateTime(view.createdAt)}</p>
          <div className="msg-body">{view.message}</div>
          <div className="form-actions">
            <a className="btn btn-primary" href={`mailto:${view.email}?subject=${encodeURIComponent(`Re: ${view.subject}`)}`}>Reply by email</a>
            <button className="btn btn-danger" onClick={() => setToDelete(view)}>Delete</button>
            <button className="btn btn-light" onClick={() => setView(null)}>Close</button>
          </div>
        </Modal>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete Message" message={toDelete ? `Delete the message "${toDelete.subject}" from ${toDelete.name}?` : ""}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} loading={deleting} />
    </div>
  );
}
