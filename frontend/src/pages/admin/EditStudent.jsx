import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import StudentForm from "../../components/StudentForm.jsx";
import { getStudentById, updateStudent } from "../../services/studentService.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getStudentById(id)
      .then((res) => setStudent(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    setError("");
    try {
      await updateStudent(id, data);
      navigate("/admin/students", { state: { success: "Student updated successfully" } });
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loader">Loading student...</div>;
  if (!student) {
    return (
      <div>
        <div className="alert alert-error">{error || "Student not found"}</div>
        <Link to="/admin/students" className="btn btn-light">← Back to list</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h2>Edit Student</h2>
        <p>Update the details of {student.fullName}</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <StudentForm initialData={student} onSubmit={handleSubmit} submitting={submitting} submitLabel="Update Student" />
    </div>
  );
}
