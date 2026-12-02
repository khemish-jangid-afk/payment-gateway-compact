import { RefreshCw, Wallet, Landmark, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import useAsync from "../hooks/useAsync";
import { getDashboard } from "../services/paymentService";
import {
  StatCard, ActivityChart, QuickAccess, RecentTransactions,
} from "../components/dashboard/DashboardWidgets";
import { formatINR } from "../utils/format";

export default function DashboardPage() {
  const { data, loading, error, refresh } = useAsync(getDashboard, { refreshInterval: 60000 });

  if (loading || !data) return <div className="loading">{error ? `Unable to load dashboard: ${error.message}` : "Loading..."}</div>;
  const { summary, activity, transactions } = data;

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Account Overview</h1>
          <p className="subtitle">Monitor your real-time payment activity</p>
        </div>
        <button className="icon-btn" onClick={refresh} aria-label="Refresh">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="stats-grid">
        <StatCard label="AVAILABLE FUNDS" value={summary.availableFunds} icon={Wallet} tone="green"
          subText={`Locked: ${formatINR(summary.lockedFunds)}`} />
        <StatCard label="PAYOUT LIMIT" value={summary.payoutLimit} icon={Landmark} tone="blue"
          subText={`On Hold: ${formatINR(summary.onHold)}`} />
        <StatCard label="TODAY'S PAY-IN" value={summary.todayPayIn} icon={ArrowDownLeft} tone="green" />
        <StatCard label="TODAY'S PAYOUT" value={summary.todayPayout} icon={ArrowUpRight} tone="blue" />
      </div>

      <div className="middle-row">
        <ActivityChart points={activity} />
        <QuickAccess />
      </div>

      <RecentTransactions rows={transactions} />
    </div>
  );
}
