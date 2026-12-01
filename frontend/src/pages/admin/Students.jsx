import { useEffect, useState, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import SearchBar from "../../components/SearchBar.jsx";
import StudentTable from "../../components/StudentTable.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Pagination from "../../components/Pagination.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getAllStudents, deleteStudent, getFilterOptions, exportStudentsCsv } from "../../services/studentService.js";

const emptyFilters = { keyword: "", course: "", department: "", semester: "", gender: "", status: "" };

export default function Students() {
  const location = useLocation();
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [options, setOptions] = useState({ courses: [], departments: [], semesters: [] });
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [reload, setReload] = useState(0);

  // Message passed from the Add / Edit pages
  useEffect(() => {
    if (location.state?.success) toast.success(location.state.success);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOptions = useCallback(() => {
    getFilterOptions().then((res) => setOptions(res.data)).catch(() => {});
  }, []);
  useEffect(loadOptions, [loadOptions]);

  // Fetch whenever filters, sorting or page change (small delay while typing)
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      getAllStudents({ ...filters, sort, order, page, limit: 10 })
        .then((res) => { setStudents(res.data); setPagination(res.pagination); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [filters, sort, order, page, reload]);

  const changeFilters = (next) => { setFilters(next); setPage(1); };

  const handleSort = (field) => {
    if (field === sort) setOrder(order === "asc" ? "desc" : "asc");
    else { setSort(field); setOrder("asc"); }
    setPage(1);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(toDelete._id);
      toast.success(`Student "${toDelete.fullName}" deleted successfully`);
      // If it was the last row of the page, go back one page
      if (students.length === 1 && page > 1) setPage(page - 1);
      setReload((n) => n + 1);
      loadOptions();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportStudentsCsv({ ...filters, sort, order }); // exports ALL records matching the filters
      toast.success("CSV file downloaded");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <div className="page-head row">
        <div>
          <h2>Manage Students</h2>
          <p>{pagination ? pagination.total : 0} record(s) found</p>
        </div>
        <div className="actions">
          <button className="btn btn-light" onClick={handleExport} disabled={exporting}>{exporting ? "Exporting..." : "⬇ Export CSV"}</button>
          <Link to="/admin/students/add" className="btn btn-primary">+ Add Student</Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <SearchBar
        filters={filters}
        onChange={changeFilters}
        onClear={() => changeFilters(emptyFilters)}
        courses={options.courses}
        departments={options.departments}
        semesters={options.semesters}
      />

      <div className="card">
        {loading ? (
          <div className="loader">Loading students...</div>
        ) : students.length === 0 ? (
          <div className="empty">No students found. Try changing the filters or add a new student.</div>
        ) : (
          <>
            <StudentTable students={students} onDelete={setToDelete} sort={sort} order={order} onSort={handleSort} />
            <Pagination pagination={pagination} onPage={setPage} />
          </>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete Student"
        message={toDelete ? `Are you sure you want to delete ${toDelete.fullName} (${toDelete.studentId})? Their login account will also be deleted. This cannot be undone.` : ""}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
}
