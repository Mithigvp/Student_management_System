// pagination = { page, pages, total, limit } from the API
export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.total === 0) return null;
  const { page, pages, total, limit } = pagination;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  // Show at most 5 page numbers around the current page
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const numbers = [];
  for (let p = start; p <= Math.min(pages, start + 4); p++) numbers.push(p);

  return (
    <div className="pagination">
      <span className="muted">Showing {from}–{to} of {total}</span>
      <div className="pages">
        <button className="btn btn-sm btn-light" disabled={page <= 1} onClick={() => onPage(page - 1)}>‹ Prev</button>
        {numbers.map((n) => (
          <button key={n} className={`btn btn-sm ${n === page ? "btn-primary" : "btn-light"}`} onClick={() => onPage(n)}>{n}</button>
        ))}
        <button className="btn btn-sm btn-light" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next ›</button>
      </div>
    </div>
  );
}
