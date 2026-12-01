import { Link } from "react-router-dom";

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

// Sortable header cell: click toggles asc/desc
function Th({ label, field, sort, order, onSort }) {
  if (!field) return <th>{label}</th>;
  const active = sort === field;
  return (
    <th className="sortable" onClick={() => onSort(field)} aria-sort={active ? (order === "asc" ? "ascending" : "descending") : "none"}>
      {label} <span className="sort-arrow">{active ? (order === "asc" ? "▲" : "▼") : "↕"}</span>
    </th>
  );
}

export default function StudentTable({ students, onDelete, sort, order, onSort }) {
  const th = (label, field) => <Th label={label} field={field} sort={sort} order={order} onSort={onSort} />;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {th("Student", "fullName")}
            {th("Student ID", "studentId")}
            {th("Email", "email")}
            <th>Phone</th>
            {th("Course", "course")}
            {th("Department", "department")}
            {th("Semester", "semester")}
            {th("Status", "status")}
            {th("Registered", "createdAt")}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s._id}>
              <td data-label="Student">
                <div className="person">
                  <span className="avatar sm">{s.fullName.charAt(0).toUpperCase()}</span>
                  <Link className="link" to={`/admin/students/${s._id}`}>{s.fullName}</Link>
                </div>
              </td>
              <td data-label="Student ID">{s.studentId}</td>
              <td data-label="Email">{s.email}</td>
              <td data-label="Phone">{s.phone}</td>
              <td data-label="Course">{s.course}</td>
              <td data-label="Department">{s.department}</td>
              <td data-label="Semester">{s.semester || "—"}</td>
              <td data-label="Status">
                <span className={`badge ${s.status === "Active" ? "badge-green" : "badge-red"}`}>{s.status}</span>
              </td>
              <td data-label="Registered">{fmtDate(s.createdAt)}</td>
              <td data-label="Actions">
                <div className="actions">
                  <Link to={`/admin/students/${s._id}`} className="btn btn-sm btn-info">View</Link>
                  <Link to={`/admin/students/${s._id}/edit`} className="btn btn-sm btn-warn">Edit</Link>
                  <button className="btn btn-sm btn-danger" onClick={() => onDelete(s)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
