import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getNotifications, markNotificationRead, markAllNotificationsRead } from "../services/portalService.js";

const fmt = (d) => new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

// Used by BOTH layouts: shows only the logged-in user's own notifications
export default function Notifications() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    getNotifications({ page, limit: 10, unread: unreadOnly ? "true" : "" })
      .then((res) => { setItems(res.data); setPagination(res.pagination); setUnreadCount(res.unreadCount); setError(""); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page, unreadOnly]);
  useEffect(load, [load]);

  const markRead = async (n) => {
    if (n.read) return;
    try {
      await markNotificationRead(n._id);
      setItems((list) => list.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
      setUnreadCount((c) => Math.max(c - 1, 0));
    } catch (err) { toast.error(err.message); }
  };

  const markAll = async () => {
    try {
      await markAllNotificationsRead();
      toast.success("All notifications marked as read");
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div>
      <div className="page-head row">
        <div><h2>Notifications</h2><p>{unreadCount} unread</p></div>
        <div className="actions">
          <label className="check"><input type="checkbox" checked={unreadOnly} onChange={(e) => { setUnreadOnly(e.target.checked); setPage(1); }} /> Unread only</label>
          <button className="btn btn-light" onClick={markAll} disabled={unreadCount === 0}>Mark all as read</button>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card">
        {loading ? <div className="loader">Loading notifications...</div> : items.length === 0 ? (
          <div className="empty">No notifications to show.</div>
        ) : (
          <>
            <ul className="list notif-list">
              {items.map((n) => (
                <li key={n._id} className={n.read ? "" : "unread-row"}>
                  <span className={`dot-state ${n.read ? "" : "unread"}`} />
                  <div>
                    <b>{n.title}</b>
                    <small>{n.message}</small>
                    <small className="muted">{fmt(n.createdAt)} {n.link && <Link className="link" to={n.link} onClick={() => markRead(n)}>Open →</Link>}</small>
                  </div>
                  {!n.read && <button className="btn btn-sm btn-light" onClick={() => markRead(n)}>Mark as read</button>}
                </li>
              ))}
            </ul>
            <Pagination pagination={pagination} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
