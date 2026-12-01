import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getStudentById } from "../../services/studentService.js";

const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

export default function StudentDetails() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getStudentById(id)
      .then((res) => setStudent(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loader">Loading student...</div>;
  if (!student) {
    return (
      <div>
        <div className="alert alert-error">{error || "Student not found"}</div>
        <Link to="/admin/students" className="btn btn-light">← Back to list</Link>
      </div>
    );
  }

  const rows = [
    ["Student ID", student.studentId],
    ["Full Name", student.fullName],
    ["Email", student.email],
    ["Phone", student.phone],
    ["Gender", student.gender || "—"],
    ["Date of Birth", fmt(student.dateOfBirth)],
    ["Course", student.course],
    ["Department", student.department],
    ["Year / Semester", student.semester || "—"],
    ["Enrollment Date", fmt(student.enrollmentDate)],
    ["Address", student.address || "—"],
    ["Login Account", student.user ? (student.user.isActive ? "Active account" : "Deactivated account") : "No login account"],
    ["Last Login", student.user?.lastLogin ? fmt(student.user.lastLogin) : "—"],
    ["Record Created", fmt(student.createdAt)],
    ["Last Updated", fmt(student.updatedAt)],
  ];

  return (
    <div>
      <div className="page-head row">
        <div>
          <h2>Student Details</h2>
          <p>Complete information about {student.fullName}</p>
        </div>
        <div className="actions">
          <Link to="/admin/students" className="btn btn-light">← Back to List</Link>
          <Link to={`/admin/students/${student._id}/edit`} className="btn btn-primary">Edit Student</Link>
        </div>
      </div>

      <div className="card details">
        <div className="details-top">
          <div className="avatar">{student.fullName.charAt(0).toUpperCase()}</div>
          <div>
            <h3>{student.fullName}</h3>
            <span className={`badge ${student.status === "Active" ? "badge-green" : "badge-red"}`}>
              {student.status}
            </span>
          </div>
        </div>
        <dl className="details-grid">
          {rows.map(([label, value]) => (
            <div key={label} className="details-item">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
