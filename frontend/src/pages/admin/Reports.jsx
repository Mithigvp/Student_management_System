import { useEffect, useState } from "react";
import DashboardCard from "../../components/DashboardCard.jsx";
import { BarChart, ColumnChart, DonutChart } from "../../components/Charts.jsx";
import { getReports } from "../../services/adminService.js";
import { exportStudentsCsv } from "../../services/studentService.js";
import { useToast } from "../../context/ToastContext.jsx";

// A small table version of each chart, so the numbers can be read exactly
function CountTable({ title, data }) {
  return (
    <div className="card">
      <h3 className="card-title">{title}</h3>
      {data.length === 0 ? <div className="empty small">No data yet</div> : (
        <table className="table stack-table">
          <tbody>{data.map((d) => <tr key={d.label}><th>{d.label}</th><td><b>{d.value}</b></td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}

export default function Reports() {
  const toast = useToast();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    getReports()
      .then((res) => setReport(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try { await exportStudentsCsv({}); toast.success("CSV file downloaded"); }
    catch (err) { toast.error(err.message); }
    finally { setExporting(false); }
  };

  if (loading) return <div className="loader">Loading reports...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  const { summary } = report;

  return (
    <div>
      <div className="page-head row">
        <div><h2>Reports &amp; Analytics</h2><p>Calculated live from the MongoDB database</p></div>
        <button className="btn btn-primary" onClick={handleExport} disabled={exporting}>{exporting ? "Exporting..." : "⬇ Export all students (CSV)"}</button>
      </div>

      <div className="stats-grid">
        <DashboardCard title="Total Students" value={summary.totalStudents} icon="🎓" color="blue" />
        <DashboardCard title="Active Students" value={summary.activeStudents} icon="✅" color="green" />
        <DashboardCard title="Inactive Students" value={summary.inactiveStudents} icon="⏸️" color="red" />
        <DashboardCard title="Courses / Departments" value={`${summary.totalCourses} / ${summary.totalDepartments}`} icon="📚" color="purple" />
      </div>

      <div className="grid-2">
        <div className="card"><h3 className="card-title">Students by Course</h3><BarChart data={report.byCourse} /></div>
        <div className="card"><h3 className="card-title">Students by Department</h3><BarChart data={report.byDepartment} /></div>
        <div className="card"><h3 className="card-title">Students by Semester</h3><BarChart data={report.bySemester} /></div>
        <div className="card"><h3 className="card-title">Active vs Inactive</h3><DonutChart data={report.byStatus} /></div>
        <div className="card"><h3 className="card-title">Gender Distribution</h3><DonutChart data={report.byGender} /></div>
        <div className="card"><h3 className="card-title">Registrations (last 12 months)</h3><ColumnChart data={report.monthly} /></div>
      </div>

      <h3 className="section-title">Detailed numbers</h3>
      <div className="grid-2">
        <CountTable title="By Course" data={report.byCourse} />
        <CountTable title="By Department" data={report.byDepartment} />
        <CountTable title="By Semester" data={report.bySemester} />
        <CountTable title="Monthly registrations" data={report.monthly} />
      </div>
    </div>
  );
}
