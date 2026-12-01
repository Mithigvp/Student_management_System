import { useEffect, useState } from "react";
import Pagination from "../../components/Pagination.jsx";
import { getMyAnnouncements } from "../../services/portalService.js";
import { fmtDate } from "../../utils/format.js";

export default function StudentAnnouncements() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    getMyAnnouncements({ page, limit: 8 })
      .then((res) => { setItems(res.data); setPagination(res.pagination); setError(""); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  const audienceLabel = (a) =>
    a.audience === "course" ? `For course: ${a.targetCourse}` : a.audience === "department" ? `For department: ${a.targetDepartment}` : "For all students";

  return (
    <div>
      <div className="page-head"><h2>Announcements</h2><p>Latest news from your college</p></div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card">
        {loading ? <div className="loader">Loading announcements...</div> : items.length === 0 ? (
          <div className="empty">No announcements right now.</div>
        ) : (
          <>
            {items.map((a) => (
              <article key={a._id} className="ann-item">
                <h4>{a.title}</h4>
                <small className="muted">{fmtDate(a.publishDate)} · {audienceLabel(a)}</small>
                <p>{a.content}</p>
              </article>
            ))}
            <Pagination pagination={pagination} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
