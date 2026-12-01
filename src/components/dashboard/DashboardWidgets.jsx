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
  return (
    <div className="card activity-card">
      <div className="card-title muted">
        <TrendingUp size={16} /> ACTIVITY ANALYSIS
      </div>
      <div className="chart-area">
        {points.length === 0 && <div className="chart-empty">No activity data available</div>}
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
              <td className="right muted">{t.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
