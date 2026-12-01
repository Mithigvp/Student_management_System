import { useEffect, useState } from "react";
import { getAcademicDetails } from "../../services/portalService.js";
import { fmtDate } from "../../utils/format.js";

const Grid = ({ rows }) => (
  <dl className="details-grid">
    {rows.map(([label, value]) => (
      <div key={label} className="details-item"><dt>{label}</dt><dd>{value || "—"}</dd></div>
    ))}
  </dl>
);

export default function AcademicDetails() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAcademicDetails()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading academic details...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  const { student, course, department } = data;

  return (
    <div>
      <div className="page-head"><h2>Academic Details</h2><p>Your course, department and enrollment information</p></div>

      <div className="card">
        <h3 className="card-title">Enrollment Information</h3>
        <Grid rows={[
          ["Student ID", student.studentId],
          ["Course", student.course],
          ["Department", student.department],
          ["Semester", student.semester],
          ["Enrollment Date", fmtDate(student.enrollmentDate)],
          ["Account Status", student.status],
        ]} />
      </div>

      <div className="card">
        <h3 className="card-title">Course Details</h3>
        {course ? (
          <>
            <Grid rows={[
              ["Course Name", course.name],
              ["Course Code", course.code],
              ["Duration", course.duration],
              ["Department", course.department?.name],
              ["Course Status", course.status],
            ]} />
            <h4 className="mt">Description</h4>
            <p className="muted">{course.description || "No description available."}</p>
          </>
        ) : <div className="empty small">Detailed information for “{student.course}” is not available yet.</div>}
      </div>

      <div className="card">
        <h3 className="card-title">Department Details</h3>
        {department ? (
          <>
            <Grid rows={[
              ["Department Name", department.name],
              ["Department Code", department.code],
              ["Head of Department", department.headOfDepartment],
            ]} />
            <h4 className="mt">Description</h4>
            <p className="muted">{department.description || "No description available."}</p>
          </>
        ) : <div className="empty small">Detailed information for “{student.department}” is not available yet.</div>}
      </div>
    </div>
  );
}
