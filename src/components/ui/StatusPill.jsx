export default function StatusPill({ status }) {
  const value = String(status || "unknown").toLowerCase();
  const label = value.charAt(0).toUpperCase() + value.slice(1);
  return <span className={`pill status-${value}`}><span className="status-dot" aria-hidden="true" />{label}</span>;
}
