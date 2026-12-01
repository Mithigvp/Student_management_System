// Small helpers for showing dates, shared by many pages
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";

export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

// MongoDB date -> value for <input type="date"> (YYYY-MM-DD)
export const toDateInput = (d) => (d ? String(d).slice(0, 10) : "");

// MongoDB date -> value for <input type="datetime-local"> in the user's own time zone
export const toDateTimeInput = (d) => {
  if (!d) return "";
  const date = new Date(d);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
