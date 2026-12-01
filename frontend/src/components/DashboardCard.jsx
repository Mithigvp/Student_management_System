export default function DashboardCard({ title, value, icon, color, note }) {
  return (
    <div className={`card stat-card ${color}`}>
      <div className="stat-icon">{icon}</div>
      <div>
        <p className="stat-title">{title}</p>
        <h2 className="stat-value">{value}</h2>
        {note && <p className="stat-note">{note}</p>}
      </div>
    </div>
  );
}
