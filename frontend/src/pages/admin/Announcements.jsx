import { useEffect, useState, useCallback } from "react";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Pagination from "../../components/Pagination.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement, getCourses, getDepartments,
} from "../../services/adminService.js";
import { fmtDateTime, toDateTimeInput } from "../../utils/format.js";

const emptyForm = { title: "", content: "", status: "Draft", publishDate: "", audience: "all", targetCourse: "", targetDepartment: "" };

function AnnouncementForm({ announcement, courses, departments, onSaved, onClose }) {
  const toast = useToast();
  const [values, setValues] = useState(
    announcement
      ? { ...emptyForm, ...announcement, publishDate: toDateTimeInput(announcement.publishDate), targetCourse: announcement.targetCourse || "", targetDepartment: announcement.targetDepartment || "" }
      : { ...emptyForm, publishDate: toDateTimeInput(new Date()) }
  );
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handle = (e) => { setValues({ ...values, [e.target.name]: e.target.value }); setErrors({ ...errors, [e.target.name]: "" }); };

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!values.title.trim()) found.title = "Title is required";
    if (!values.content.trim()) found.content = "Content is required";
    if (!values.publishDate) found.publishDate = "Announcement date is required";
    if (values.audience === "course" && !values.targetCourse) found.targetCourse = "Select a course";
    if (values.audience === "department" && !values.targetDepartment) found.targetDepartment = "Select a department";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setError("");
    const payload = {
      title: values.title.trim(), content: values.content.trim(), status: values.status,
      publishDate: new Date(values.publishDate).toISOString(), audience: values.audience,
      targetCourse: values.audience === "course" ? values.targetCourse : "",
      targetDepartment: values.audience === "department" ? values.targetDepartment : "",
    };
    try {
      const res = announcement ? await updateAnnouncement(announcement._id, payload) : await createAnnouncement(payload);
      toast.success(res.message);
      onSaved();
    } catch (err) { setError(err.message); setSaving(false); }
  };

  return (
    <Modal title={announcement ? "Edit Announcement" : "New Announcement"} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-grid">
          <div className="form-group full">
            <label htmlFor="title">Title <span className="req">*</span></label>
            <input id="title" name="title" className={`input ${errors.title ? "input-error" : ""}`} value={values.title} onChange={handle} />
            {errors.title && <small className="error-text">{errors.title}</small>}
          </div>
          <div className="form-group full">
            <label htmlFor="content">Content <span className="req">*</span></label>
            <textarea id="content" name="content" rows="5" className={`input ${errors.content ? "input-error" : ""}`} value={values.content} onChange={handle} />
            {errors.content && <small className="error-text">{errors.content}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="publishDate">Announcement date <span className="req">*</span></label>
            <input id="publishDate" name="publishDate" type="datetime-local" className={`input ${errors.publishDate ? "input-error" : ""}`} value={values.publishDate} onChange={handle} />
            {errors.publishDate && <small className="error-text">{errors.publishDate}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" className="input" value={values.status} onChange={handle}>
              <option value="Draft">Draft (not visible to students)</option>
              <option value="Published">Published</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="audience">Send to</label>
            <select id="audience" name="audience" className="input" value={values.audience} onChange={handle}>
              <option value="all">All students</option>
              <option value="course">Students of a course</option>
              <option value="department">Students of a department</option>
            </select>
          </div>
          {values.audience === "course" && (
            <div className="form-group">
              <label htmlFor="targetCourse">Course <span className="req">*</span></label>
              <select id="targetCourse" name="targetCourse" className={`input ${errors.targetCourse ? "input-error" : ""}`} value={values.targetCourse} onChange={handle}>
                <option value="">Select course</option>
                {courses.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
              {errors.targetCourse && <small className="error-text">{errors.targetCourse}</small>}
            </div>
          )}
          {values.audience === "department" && (
            <div className="form-group">
              <label htmlFor="targetDepartment">Department <span className="req">*</span></label>
              <select id="targetDepartment" name="targetDepartment" className={`input ${errors.targetDepartment ? "input-error" : ""}`} value={values.targetDepartment} onChange={handle}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d.name}>{d.name}</option>)}
              </select>
              {errors.targetDepartment && <small className="error-text">{errors.targetDepartment}</small>}
            </div>
          )}
        </div>
        <p className="muted small-text" style={{ whiteSpace: "normal", marginTop: 10 }}>
          Students see an announcement (and get a notification) only when it is Published and its date has arrived.
        </p>
        <div className="form-actions">
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Announcement"}</button>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}

const audienceText = (a) => (a.audience === "course" ? `Course: ${a.targetCourse}` : a.audience === "department" ? `Dept: ${a.targetDepartment}` : "All students");

export default function Announcements() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({ keyword: "", status: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getCourses().then((r) => setCourses(r.data)).catch(() => {});
    getDepartments().then((r) => setDepartments(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getAnnouncements({ ...filters, page, limit: 10 })
        .then((r) => { setItems(r.data); setPagination(r.pagination); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page, reload]);

  const refresh = useCallback(() => setReload((n) => n + 1), []);
  const set = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };

  // Publish / unpublish with one click
  const toggleStatus = async (a) => {
    try {
      const res = await updateAnnouncement(a._id, { status: a.status === "Published" ? "Draft" : "Published" });
      toast.success(res.message);
      refresh();
    } catch (err) { toast.error(err.message); }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const r = await deleteAnnouncement(toDelete._id);
      toast.success(r.message);
      if (items.length === 1 && page > 1) setPage(page - 1);
      refresh();
    } catch (err) { toast.error(err.message); }
    finally { setDeleting(false); setToDelete(null); }
  };

  return (
    <div>
      <div className="page-head row">
        <div><h2>Announcements</h2><p>{pagination ? pagination.total : 0} announcement(s)</p></div>
        <button className="btn btn-primary" onClick={() => setForm("new")}>+ New Announcement</button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card filter-bar users-filter">
        <input className="input" placeholder="Search by title..." value={filters.keyword} onChange={set("keyword")} />
        <select className="input" value={filters.status} onChange={set("status")}>
          <option value="">All Status</option><option value="Published">Published</option><option value="Draft">Draft</option>
        </select>
        <span />
        <button className="btn btn-light" onClick={() => { setFilters({ keyword: "", status: "" }); setPage(1); }}>Clear Filters</button>
      </div>
      <div className="card">
        {loading ? <div className="loader">Loading announcements...</div> : items.length === 0 ? <div className="empty">No announcements found.</div> : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Title</th><th>Audience</th><th>Announcement Date</th><th>Status</th><th>Created By</th><th>Actions</th></tr></thead>
                <tbody>
                  {items.map((a) => (
                    <tr key={a._id}>
                      <td data-label="Title"><b>{a.title}</b><br /><small className="muted">{a.content.length > 70 ? `${a.content.slice(0, 70)}…` : a.content}</small></td>
                      <td data-label="Audience">{audienceText(a)}</td>
                      <td data-label="Date">{fmtDateTime(a.publishDate)}</td>
                      <td data-label="Status"><span className={`badge ${a.status === "Published" ? "badge-green" : "badge-amber"}`}>{a.status}</span></td>
                      <td data-label="Created By">{a.createdBy?.name || "—"}</td>
                      <td data-label="Actions">
                        <div className="actions">
                          <button className={`btn btn-sm ${a.status === "Published" ? "btn-light" : "btn-success"}`} onClick={() => toggleStatus(a)}>{a.status === "Published" ? "Unpublish" : "Publish"}</button>
                          <button className="btn btn-sm btn-warn" onClick={() => setForm(a)}>Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => setToDelete(a)}>Delete</button>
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

      {form && <AnnouncementForm announcement={form === "new" ? null : form} courses={courses} departments={departments} onClose={() => setForm(null)} onSaved={() => { setForm(null); refresh(); }} />}
      <ConfirmDialog open={!!toDelete} title="Delete Announcement" message={toDelete ? `Delete the announcement "${toDelete.title}"?` : ""}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} loading={deleting} />
    </div>
  );
}
