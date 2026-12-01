export default function SearchBar({ filters, onChange, onClear, courses, departments, semesters }) {
  const set = (field) => (e) => onChange({ ...filters, [field]: e.target.value });

  return (
    <div className="card filter-bar">
      <input
        type="text"
        className="input search-input"
        placeholder="Search by name, email or student ID..."
        value={filters.keyword}
        onChange={set("keyword")}
      />
      <select className="input" value={filters.course} onChange={set("course")}>
        <option value="">All Courses</option>
        {courses.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <select className="input" value={filters.department} onChange={set("department")}>
        <option value="">All Departments</option>
        {departments.map((d) => <option key={d} value={d}>{d}</option>)}
      </select>
      <select className="input" value={filters.semester} onChange={set("semester")}>
        <option value="">All Semesters</option>
        {semesters.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select className="input" value={filters.gender} onChange={set("gender")}>
        <option value="">All Genders</option>
        <option value="Male">Male</option>
        <option value="Female">Female</option>
        <option value="Other">Other</option>
      </select>
      <select className="input" value={filters.status} onChange={set("status")}>
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
      <button className="btn btn-light" onClick={onClear}>Clear Filters</button>
    </div>
  );
}
