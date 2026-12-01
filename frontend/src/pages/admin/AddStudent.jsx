import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentForm from "../../components/StudentForm.jsx";
import { createStudent } from "../../services/studentService.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function AddStudent() {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (data) => {
    setSubmitting(true);
    setError("");
    try {
      const res = await createStudent(data);
      navigate("/admin/students", { state: { success: res.message } });
    } catch (err) {
      // Includes backend messages such as "A record with this studentId already exists"
      setError(err.message);
      toast.error(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <h2>Add Student</h2>
        <p>Fill in the details to register a new student</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <StudentForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Save Student" allowPassword />
    </div>
  );
}
