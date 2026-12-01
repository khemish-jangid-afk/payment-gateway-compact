export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="log-header">
      <div>
        <h1>{title}</h1>
        <p className="log-subtitle">{subtitle}</p>
      </div>
      <div className="log-actions">{actions}</div>
    </div>
  );
}
