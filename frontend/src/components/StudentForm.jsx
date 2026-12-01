import { useState, useEffect } from "react";
import { getCourses, getDepartments } from "../services/adminService.js";
import PasswordInput from "./PasswordInput.jsx";

export const SEMESTERS = ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"];

const emptyForm = {
  studentId: "", fullName: "", email: "", phone: "", gender: "", dateOfBirth: "",
  course: "", department: "", semester: "", address: "", enrollmentDate: "", status: "Active", password: "",
};

// Dates from MongoDB look like 2024-05-01T00:00:00.000Z; inputs need YYYY-MM-DD
const toDateInput = (d) => (d ? String(d).slice(0, 10) : "");

function validate(values, allowPassword) {
  const errors = {};
  if (!values.studentId.trim()) errors.studentId = "Student ID is required";
  if (!values.fullName.trim()) errors.fullName = "Full name is required";
  else if (values.fullName.trim().length < 2) errors.fullName = "Name must be at least 2 characters";
  if (!values.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter a valid email address";
  if (!values.phone.trim()) errors.phone = "Phone number is required";
  else if (!/^[0-9]{10}$/.test(values.phone.trim())) errors.phone = "Phone must be exactly 10 digits";
  if (!values.gender) errors.gender = "Please select a gender";
  if (!values.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
  if (!values.course) errors.course = "Please select a course";
  if (!values.department) errors.department = "Please select a department";
  if (!values.semester) errors.semester = "Year / Semester is required";
  if (!values.address.trim()) errors.address = "Address is required";
  if (!values.enrollmentDate) errors.enrollmentDate = "Enrollment date is required";
  if (allowPassword && values.password) {
    if (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/[0-9]/.test(values.password))
      errors.password = "Password needs 8+ characters with a letter and a number";
  }
  return errors;
}

// allowPassword = true on the Add page: admin may also create a login account for the student
export default function StudentForm({ initialData, onSubmit, submitting, submitLabel = "Save Student", allowPassword = false }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [listError, setListError] = useState("");

  // Courses and departments come from the database (managed by the admin)
  useEffect(() => {
    Promise.all([getCourses(), getDepartments()])
      .then(([c, d]) => { setCourses(c.data); setDepartments(d.data); })
      .catch((err) => setListError(err.message));
  }, []);

  const fromInitial = (d) => ({ ...emptyForm, ...d, dateOfBirth: toDateInput(d.dateOfBirth), enrollmentDate: toDateInput(d.enrollmentDate), password: "" });

  // When editing, fill the form with the existing student
  useEffect(() => {
    if (initialData) setValues(fromInitial(initialData));
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      // Choosing a course fills its department automatically
      if (name === "course") {
        const c = courses.find((x) => x.name === value);
        if (c && c.department) next.department = c.department.name;
      }
      return next;
    });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values, allowPassword);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      const { _id, __v, createdAt, updatedAt, user, password, ...clean } = values;
      const payload = {
        ...clean,
        studentId: clean.studentId.trim(), fullName: clean.fullName.trim(),
        email: clean.email.trim(), phone: clean.phone.trim(),
      };
      if (allowPassword && password) payload.password = password;
      onSubmit(payload);
    }
  };

  const handleReset = () => {
    setErrors({});
    setValues(initialData ? fromInitial(initialData) : emptyForm);
  };

  // Make sure the current value is selectable even if it is not in the list any more
  const withCurrent = (list, current) => (current && !list.includes(current) ? [current, ...list] : list);
  const courseNames = withCurrent(courses.map((c) => c.name), values.course);
  const deptNames = withCurrent(departments.map((d) => d.name), values.department);

  const field = (name, label, type = "text", extra = {}) => (
    <div className="form-group">
      <label htmlFor={name}>{label} <span className="req">*</span></label>
      <input
        id={name} name={name} type={type}
        className={`input ${errors[name] ? "input-error" : ""}`}
        value={values[name]} onChange={handleChange} {...extra}
      />
      {errors[name] && <small className="error-text">{errors[name]}</small>}
    </div>
  );

  const select = (name, label, options, placeholder) => (
    <div className="form-group">
      <label htmlFor={name}>{label} <span className="req">*</span></label>
      <select id={name} name={name} value={values[name]} onChange={handleChange} className={`input ${errors[name] ? "input-error" : ""}`}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {errors[name] && <small className="error-text">{errors[name]}</small>}
    </div>
  );

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {listError && <div className="alert alert-error">{listError}</div>}
      {!listError && courses.length === 0 && (
        <div className="alert alert-info">No courses found yet. Add departments and courses first (Manage Departments / Manage Courses).</div>
      )}
      <div className="form-grid">
        {field("studentId", "Student ID", "text", { placeholder: "e.g. STU001" })}
        {field("fullName", "Full Name", "text", { placeholder: "e.g. Rahul Sharma" })}
        {field("email", "Email Address", "email", { placeholder: "e.g. rahul@example.com" })}
        {field("phone", "Phone Number", "tel", { placeholder: "10 digit number", maxLength: 10 })}
        {select("gender", "Gender", ["Male", "Female", "Other"], "Select gender")}
        {field("dateOfBirth", "Date of Birth", "date")}
        {select("course", "Course", courseNames, "Select course")}
        {select("department", "Department", deptNames, "Select department")}
        {select("semester", "Year / Semester", withCurrent(SEMESTERS, values.semester), "Select semester")}
        {field("enrollmentDate", "Enrollment Date", "date")}

        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={values.status} onChange={handleChange} className="input">
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {allowPassword && (
          <div className="form-group">
            <label htmlFor="password">Login password <small className="muted">(optional)</small></label>
            <PasswordInput id="password" name="password" value={values.password} onChange={handleChange}
              hasError={!!errors.password} placeholder="Leave empty for no login account" autoComplete="new-password" />
            {errors.password && <small className="error-text">{errors.password}</small>}
          </div>
        )}

        <div className="form-group full">
          <label htmlFor="address">Address <span className="req">*</span></label>
          <textarea id="address" name="address" rows="3" value={values.address}
            onChange={handleChange} placeholder="Full address"
            className={`input ${errors.address ? "input-error" : ""}`} />
          {errors.address && <small className="error-text">{errors.address}</small>}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn btn-light" onClick={handleReset} disabled={submitting}>Reset</button>
      </div>
    </form>
  );
}
