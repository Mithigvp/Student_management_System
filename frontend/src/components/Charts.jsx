import { useState } from "react";

// Lightweight SVG/CSS charts (no chart library needed). All take data = [{ label, value }].
const COLORS = ["#0b2a5b", "#38a3d8", "#16a34a", "#f59e0b", "#7c3aed", "#e11d48", "#0d9488", "#64748b"];

function EmptyChart() {
  return <div className="empty small">No data yet</div>;
}

// Horizontal bars - good for "Students by Course / Department"
export function BarChart({ data }) {
  if (!data || data.length === 0) return <EmptyChart />;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="bar-chart">
      {data.slice(0, 8).map((d, i) => (
        <div className="bar-row" key={d.label} title={`${d.label}: ${d.value}`}>
          <span className="bar-label">{d.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(d.value / max) * 100}%`, background: COLORS[i % COLORS.length] }} />
          </div>
          <span className="bar-value">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

// Vertical columns - good for months
export function ColumnChart({ data }) {
  const [active, setActive] = useState(null);
  if (!data || data.length === 0) return <EmptyChart />;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="col-chart">
      <div className="col-tip">{active !== null ? `${data[active].label}: ${data[active].value} registration(s)` : "Hover a bar for details"}</div>
      <div className="col-area">
        {data.map((d, i) => (
          <div className="col-item" key={d.label} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
            <span className="col-value">{d.value}</span>
            <div className={`col-bar ${active === i ? "on" : ""}`} style={{ height: `${Math.max((d.value / max) * 100, d.value > 0 ? 4 : 1)}%` }} />
            <span className="col-label">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Donut - good for Active vs Inactive
export function DonutChart({ data }) {
  const [active, setActive] = useState(null);
  const total = data ? data.reduce((s, d) => s + d.value, 0) : 0;
  if (!data || total === 0) return <EmptyChart />;

  const colors = { Active: "#16a34a", Inactive: "#e11d48" };
  const r = 15.9155; // circumference = 100, so values are percentages
  let offset = 25;
  const segments = data.map((d, i) => {
    const pct = (d.value / total) * 100;
    const seg = { ...d, pct, offset, color: colors[d.label] || COLORS[i % COLORS.length] };
    offset -= pct;
    return seg;
  });
  const shown = active !== null ? segments[active] : null;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 42 42" className="donut" role="img" aria-label="Donut chart">
        <circle cx="21" cy="21" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
        {segments.map((s, i) => (
          <circle
            key={s.label} cx="21" cy="21" r={r} fill="none" stroke={s.color}
            strokeWidth={active === i ? 7 : 6} strokeDasharray={`${s.pct} ${100 - s.pct}`} strokeDashoffset={s.offset}
            onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} style={{ cursor: "pointer", transition: "stroke-width .15s" }}
          />
        ))}
        <text x="21" y="20.5" textAnchor="middle" className="donut-num">{shown ? shown.value : total}</text>
        <text x="21" y="26" textAnchor="middle" className="donut-sub">{shown ? shown.label : "Total"}</text>
      </svg>
      <ul className="legend">
        {segments.map((s, i) => (
          <li key={s.label} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
            <span className="dot" style={{ background: s.color }} /> {s.label}: <b>{s.value}</b> ({Math.round(s.pct)}%)
          </li>
        ))}
      </ul>
    </div>
  );
}
