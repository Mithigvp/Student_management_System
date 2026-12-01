import { useEffect, useState, useCallback } from "react";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  getDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment,
  getCourses, assignCoursesToDepartment,
} from "../../services/adminService.js";

const emptyForm = { name: "", code: "", headOfDepartment: "", description: "" };

function DepartmentForm({ department, onSaved, onClose }) {
  const toast = useToast();
  const [values, setValues] = useState(department ? { ...emptyForm, ...department } : emptyForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handle = (e) => { setValues({ ...values, [e.target.name]: e.target.value }); setErrors({ ...errors, [e.target.name]: "" }); };

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!values.name.trim()) found.name = "Department name is required";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setError("");
    const payload = { name: values.name.trim(), code: values.code, headOfDepartment: values.headOfDepartment, description: values.description };
    try {
      const res = department ? await updateDepartment(department._id, payload) : await createDepartment(payload);
      toast.success(res.message);
      onSaved();
    } catch (err) { setError(err.message); setSaving(false); }
  };

  return (
    <Modal title={department ? "Edit Department" : "Add Department"} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="name">Department Name <span className="req">*</span></label>
            <input id="name" name="name" className={`input ${errors.name ? "input-error" : ""}`} value={values.name} onChange={handle} placeholder="e.g. Computer Science" />
            {errors.name && <small className="error-text">{errors.name}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="code">Department Code</label>
            <input id="code" name="code" className="input" value={values.code || ""} onChange={handle} placeholder="e.g. CS" />
          </div>
          <div className="form-group full">
            <label htmlFor="headOfDepartment">Head of Department</label>
            <input id="headOfDepartment" name="headOfDepartment" className="input" value={values.headOfDepartment || ""} onChange={handle} />
          </div>
          <div className="form-group full">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows="3" className="input" value={values.description || ""} onChange={handle} />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Department"}</button>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}

// Choose courses to move into this department
function AssignCoursesModal({ department, onDone, onClose }) {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCourses().then((r) => setCourses(r.data)).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const save = async () => {
    setSaving(true);
    try {
      const res = await assignCoursesToDepartment(department._id, selected);
      toast.success(res.message);
      onDone();
    } catch (err) { toast.error(err.message); setSaving(false); }
  };

  return (
    <Modal title={`Assign courses to ${department.name}`} onClose={onClose}>
      <p className="muted">Selected courses (and their students) will move to this department.</p>
      <div className="pick-list">
        {loading ? <div className="loader small">Loading...</div> : courses.length === 0 ? <div className="empty small">No courses exist yet. Add a course first.</div> : courses.map((c) => (
          <label key={c._id} className="pick-item">
            <input type="checkbox" checked={selected.includes(c._id)} onChange={() => toggle(c._id)} />
            <span><b>{c.name}</b> <small>{c.code} · currently in {c.department?.name || "—"}</small></span>
          </label>
        ))}
      </div>
      <div className="form-actions">
        <button className="btn btn-primary" onClick={save} disabled={saving || selected.length === 0}>{saving ? "Assigning..." : `Assign ${selected.length} course(s)`}</button>
        <button className="btn btn-light" onClick={onClose}>Cancel</button>
      </div>
    </Modal>
  );
}

export default function ManageDepartments() {
  const toast = useToast();
  const [departments, setDepartments] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);       // null | "new" | department
  const [assign, setAssign] = useState(null);
  const [view, setView] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getDepartments({ keyword })
        .then((r) => { setDepartments(r.data); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [keyword, reload]);

  const refresh = useCallback(() => setReload((n) => n + 1), []);

  const openView = async (d) => {
    try { const r = await getDepartment(d._id); setView(r.data); } catch (err) { toast.error(err.message); }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const r = await deleteDepartment(toDelete._id);
      toast.success(r.message);
      refresh();
    } catch (err) { toast.error(err.message); } // e.g. "Cannot delete: 2 course(s) belong to this department..."
    finally { setDeleting(false); setToDelete(null); }
  };

  return (
    <div>
      <div className="page-head row">
        <div><h2>Manage Departments</h2><p>{departments.length} department(s)</p></div>
        <button className="btn btn-primary" onClick={() => setForm("new")}>+ Add Department</button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card"><input className="input" placeholder="Search departments by name or code..." value={keyword} onChange={(e) => setKeyword(e.target.value)} /></div>
      <div className="card">
        {loading ? <div className="loader">Loading departments...</div> : departments.length === 0 ? (
          <div className="empty">No departments found. Add your first department.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Department</th><th>Code</th><th>Head of Department</th><th>Courses</th><th>Students</th><th>Actions</th></tr></thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d._id}>
                    <td data-label="Department"><b>{d.name}</b></td>
                    <td data-label="Code">{d.code || "—"}</td>
                    <td data-label="Head">{d.headOfDepartment || "—"}</td>
                    <td data-label="Courses">{d.courseCount}</td>
                    <td data-label="Students">{d.studentCount}</td>
                    <td data-label="Actions">
                      <div className="actions">
                        <button className="btn btn-sm btn-info" onClick={() => openView(d)}>View</button>
                        <button className="btn btn-sm btn-light" onClick={() => setAssign(d)}>Assign Courses</button>
                        <button className="btn btn-sm btn-warn" onClick={() => setForm(d)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => setToDelete(d)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {form && <DepartmentForm department={form === "new" ? null : form} onClose={() => setForm(null)} onSaved={() => { setForm(null); refresh(); }} />}
      {assign && <AssignCoursesModal department={assign} onClose={() => setAssign(null)} onDone={() => { setAssign(null); refresh(); }} />}
      {view && (
        <Modal title={view.name} onClose={() => setView(null)} wide>
          <p className="muted">{view.description || "No description"}</p>
          <p><b>Code:</b> {view.code || "—"} &nbsp; <b>Head of Department:</b> {view.headOfDepartment || "—"}</p>
          <div className="grid-2 mt">
            <div>
              <h4>Courses ({view.courses.length})</h4>
              {view.courses.length === 0 ? <div className="empty small">No courses</div> : (
                <ul className="list">{view.courses.map((c) => <li key={c._id}><div><b>{c.name}</b><small>{c.code} · {c.duration}</small></div><span className={`badge ${c.status === "Active" ? "badge-green" : "badge-red"}`}>{c.status}</span></li>)}</ul>
              )}
            </div>
            <div>
              <h4>Students ({view.students.length})</h4>
              {view.students.length === 0 ? <div className="empty small">No students</div> : (
                <ul className="list">{view.students.map((s) => <li key={s._id}><div><b>{s.fullName}</b><small>{s.studentId} · {s.course}</small></div><span className={`badge ${s.status === "Active" ? "badge-green" : "badge-red"}`}>{s.status}</span></li>)}</ul>
              )}
            </div>
          </div>
        </Modal>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete Department"
        message={toDelete ? `Delete the department "${toDelete.name}"? A department that still has courses or students cannot be deleted.` : ""}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} loading={deleting} />
    </div>
  );
}
