import { useNavigate } from "react-router-dom";
import { TrendingUp, ChevronRight, FileText } from "lucide-react";
import StatusPill from "../ui/StatusPill";
import { formatINR } from "../../utils/format";

export function StatCard({ label, value, subText, icon: Icon, tone = "green" }) {
  return (
    <div className="stat-card">
      <div className="stat-head">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`stat-icon ${tone}`}>
            <Icon size={16} />
          </span>
        )}
      </div>
      <div className="stat-value">{formatINR(value)}</div>
      {subText && <div className="stat-sub">{subText}</div>}
    </div>
  );
}

export function ActivityChart({ points }) {
  const safePoints = (points || []).map((point, index) => ({ ...point, date: point.date || `Day ${index + 1}`, payin: Number(point.payin || 0), payout: Number(point.payout || 0) }));
  const max = Math.max(1, ...safePoints.flatMap((point) => [point.payin, point.payout]));
  const width = 760; const height = 250; const padX = 42; const padY = 22;
  const groupWidth = safePoints.length ? (width - padX * 2) / safePoints.length : 0;
  const x = (index) => padX + index * groupWidth;
  const y = (value) => height - padY - (value / max) * (height - padY * 2);
  const barWidth = Math.min(22, Math.max(8, groupWidth * 0.22));
  const barHeight = (value) => Math.max(0, height - padY - y(value));
  return (
    <div className="card activity-card">
      <div className="card-title muted">
        <TrendingUp size={16} /> ACTIVITY ANALYSIS
      </div>
      <div className="chart-area">
        {safePoints.length === 0 ? <div className="chart-empty">No activity data available</div> : <svg className="activity-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Pay-in and payout activity">
          {[0, 0.5, 1].map((tick) => <line key={tick} x1={padX} x2={width - padX} y1={y(max * tick)} y2={y(max * tick)} className="chart-grid" />)}
          {safePoints.map((point, index) => {
            const groupX = x(index);
            const center = groupX + groupWidth / 2;
            return <g key={`${point.date}-${index}`}>
              <rect x={center - barWidth - 2} y={y(point.payin)} width={barWidth} height={barHeight(point.payin)} rx="3" className="chart-bar payin-bar" />
              <rect x={center + 2} y={y(point.payout)} width={barWidth} height={barHeight(point.payout)} rx="3" className="chart-bar payout-bar" />
              <text x={center} y={height - 3} textAnchor="middle" className="chart-label">{new Date(point.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</text>
            </g>;
          })}
        </svg>}
      </div>
      <div className="chart-legend">
        <span className="legend green">● Pay-in</span>
        <span className="legend blue">● Payout</span>
      </div>
    </div>
  );
}

export function QuickAccess() {
  const navigate = useNavigate();
  const items = [
    { label: "Request Settlement", to: "/add-transfer2w" },
    { label: "Transaction Logs", to: "/payin" },
  ];
  return (
    <div className="card quick-card">
      <h4 className="card-title muted">QUICK ACCESS</h4>
      {items.map((item) => (
        <button key={item.label} className="quick-item" onClick={() => navigate(item.to)}>
          {item.label} <ChevronRight size={16} />
        </button>
      ))}
    </div>
  );
}

export function RecentTransactions({ rows }) {
  return (
    <div className="card table-card">
      <div className="table-title">
        <FileText size={18} />
        <h3>Recent Transactions</h3>
      </div>
      <table>
        <thead>
          <tr>
            <th>TRANSACTION REF</th>
            <th>TYPE</th>
            <th className="right">AMOUNT</th>
            <th>STATUS</th>
            <th className="right">DATE</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.ref}>
              <td>{t.ref}</td>
              <td><span className="pill payin">{t.type}</span></td>
              <td className="right bold">{formatINR(t.amount)}</td>
              <td><StatusPill status={t.status} /></td>
              <td className="right muted">
                {t.date ? <><div>{new Date(t.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div><div className="sub-text">{new Date(t.date).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div></> : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
