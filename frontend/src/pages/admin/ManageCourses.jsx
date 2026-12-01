import { useEffect, useState, useCallback } from "react";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  getCourses, createCourse, updateCourse, deleteCourse, getDepartments, assignStudentsToCourse, getCourse,
} from "../../services/adminService.js";
import { getAllStudents } from "../../services/studentService.js";

const emptyForm = { name: "", code: "", duration: "", description: "", department: "", status: "Active" };

function CourseForm({ course, departments, onSaved, onClose }) {
  const toast = useToast();
  const [values, setValues] = useState(course ? { ...emptyForm, ...course, department: course.department?._id || "" } : emptyForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handle = (e) => { setValues({ ...values, [e.target.name]: e.target.value }); setErrors({ ...errors, [e.target.name]: "" }); };

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!values.name.trim()) found.name = "Course name is required";
    if (!values.code.trim()) found.code = "Course code is required";
    if (!values.duration.trim()) found.duration = "Duration is required";
    if (!values.department) found.department = "Please select a department";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setError("");
    const payload = { name: values.name.trim(), code: values.code.trim(), duration: values.duration.trim(), description: values.description, department: values.department, status: values.status };
    try {
      const res = course ? await updateCourse(course._id, payload) : await createCourse(payload);
      toast.success(res.message);
      onSaved();
    } catch (err) { setError(err.message); setSaving(false); }
  };

  const f = (name, label, extra = {}) => (
    <div className="form-group">
      <label htmlFor={name}>{label} <span className="req">*</span></label>
      <input id={name} name={name} value={values[name]} onChange={handle} className={`input ${errors[name] ? "input-error" : ""}`} {...extra} />
      {errors[name] && <small className="error-text">{errors[name]}</small>}
    </div>
  );

  return (
    <Modal title={course ? "Edit Course" : "Add Course"} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-grid">
          {f("name", "Course Name", { placeholder: "e.g. Bachelor of Computer Applications" })}
          {f("code", "Course Code", { placeholder: "e.g. BCA" })}
          {f("duration", "Duration", { placeholder: "e.g. 3 Years" })}
          <div className="form-group">
            <label htmlFor="department">Department <span className="req">*</span></label>
            <select id="department" name="department" value={values.department} onChange={handle} className={`input ${errors.department ? "input-error" : ""}`}>
              <option value="">Select department</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
            {errors.department && <small className="error-text">{errors.department}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="status">Course Status</label>
            <select id="status" name="status" value={values.status} onChange={handle} className="input">
              <option value="Active">Active</option><option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="form-group full">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows="3" value={values.description || ""} onChange={handle} className="input" />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Course"}</button>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}

// Pick students and assign them to this course
function AssignModal({ course, onDone, onClose }) {
  const toast = useToast();
  const [keyword, setKeyword] = useState("");
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getAllStudents({ keyword, limit: 20, sort: "fullName", order: "asc" })
        .then((r) => setStudents(r.data)).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const save = async () => {
    setSaving(true);
    try {
      const res = await assignStudentsToCourse(course._id, selected);
      toast.success(res.message);
      onDone();
    } catch (err) { toast.error(err.message); setSaving(false); }
  };

  return (
    <Modal title={`Assign students to ${course.name}`} onClose={onClose}>
      <input className="input" placeholder="Search students..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      <div className="pick-list">
        {loading ? <div className="loader small">Loading...</div> : students.length === 0 ? <div className="empty small">No students found</div> : students.map((s) => (
          <label key={s._id} className="pick-item">
            <input type="checkbox" checked={selected.includes(s._id)} onChange={() => toggle(s._id)} />
            <span><b>{s.fullName}</b> <small>{s.studentId} · currently {s.course}</small></span>
          </label>
        ))}
      </div>
      <div className="form-actions">
        <button className="btn btn-primary" onClick={save} disabled={saving || selected.length === 0}>{saving ? "Assigning..." : `Assign ${selected.length} student(s)`}</button>
        <button className="btn btn-light" onClick={onClose}>Cancel</button>
      </div>
    </Modal>
  );
}

export default function ManageCourses() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);      // null | "new" | course
  const [assign, setAssign] = useState(null);
  const [view, setView] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => { getDepartments().then((r) => setDepartments(r.data)).catch(() => {}); }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      getCourses({ keyword })
        .then((r) => { setCourses(r.data); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [keyword, reload]);

  const refresh = useCallback(() => setReload((n) => n + 1), []);

  const openView = async (c) => {
    try { const r = await getCourse(c._id); setView(r.data); } catch (err) { toast.error(err.message); }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const r = await deleteCourse(toDelete._id);
      toast.success(r.message);
      refresh();
    } catch (err) { toast.error(err.message); } // e.g. "Cannot delete: 3 student(s) are assigned..."
    finally { setDeleting(false); setToDelete(null); }
  };

  return (
    <div>
      <div className="page-head row">
        <div><h2>Manage Courses</h2><p>{courses.length} course(s)</p></div>
        <button className="btn btn-primary" onClick={() => setForm("new")} disabled={departments.length === 0} title={departments.length === 0 ? "Add a department first" : ""}>+ Add Course</button>
      </div>
      {departments.length === 0 && <div className="alert alert-info">Add at least one department before creating courses.</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card"><input className="input" placeholder="Search courses by name or code..." value={keyword} onChange={(e) => setKeyword(e.target.value)} /></div>
      <div className="card">
        {loading ? <div className="loader">Loading courses...</div> : courses.length === 0 ? <div className="empty">No courses found.</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Course Name</th><th>Code</th><th>Duration</th><th>Department</th><th>Students</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id}>
                    <td data-label="Course Name"><b>{c.name}</b></td>
                    <td data-label="Code">{c.code}</td>
                    <td data-label="Duration">{c.duration}</td>
                    <td data-label="Department">{c.department?.name || "—"}</td>
                    <td data-label="Students">{c.studentCount}</td>
                    <td data-label="Status"><span className={`badge ${c.status === "Active" ? "badge-green" : "badge-red"}`}>{c.status}</span></td>
                    <td data-label="Actions">
                      <div className="actions">
                        <button className="btn btn-sm btn-info" onClick={() => openView(c)}>View</button>
                        <button className="btn btn-sm btn-light" onClick={() => setAssign(c)} disabled={c.status !== "Active"}>Assign</button>
                        <button className="btn btn-sm btn-warn" onClick={() => setForm(c)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => setToDelete(c)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {form && <CourseForm course={form === "new" ? null : form} departments={departments} onClose={() => setForm(null)} onSaved={() => { setForm(null); refresh(); }} />}
      {assign && <AssignModal course={assign} onClose={() => setAssign(null)} onDone={() => { setAssign(null); refresh(); }} />}
      {view && (
        <Modal title={`${view.name} (${view.code})`} onClose={() => setView(null)}>
          <p className="muted">{view.description || "No description"}</p>
          <p><b>Duration:</b> {view.duration} &nbsp; <b>Department:</b> {view.department?.name} &nbsp; <b>Status:</b> {view.status}</p>
          <h4 className="mt">Students in this course ({view.students.length})</h4>
          {view.students.length === 0 ? <div className="empty small">No students assigned</div> : (
            <ul className="list">{view.students.map((s) => <li key={s._id}><div><b>{s.fullName}</b><small>{s.studentId} · {s.semester || "—"}</small></div><span className={`badge ${s.status === "Active" ? "badge-green" : "badge-red"}`}>{s.status}</span></li>)}</ul>
          )}
        </Modal>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete Course"
        message={toDelete ? `Delete the course "${toDelete.name}"? A course with assigned students cannot be deleted until they are reassigned.` : ""}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} loading={deleting} />
    </div>
  );
}
