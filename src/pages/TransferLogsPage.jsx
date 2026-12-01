import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, ArrowUpRight, Download, Info } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import SearchBox from "../components/ui/SearchBox";
import EmptyRow from "../components/ui/EmptyRow";
import StatusPill from "../components/ui/StatusPill";
import useAsync from "../hooks/useAsync";
import useFilters from "../hooks/useFilters";
import { getSettlementLogs } from "../services/paymentService";
import { SETTLEMENT_STATUSES } from "../utils/constants";
import { filterRows } from "../utils/filters";
import { formatDateTime, formatINR } from "../utils/format";
import { exportToCsv } from "../utils/csv";

const searchFields = (r) => [r.id];

export default function TransferLogsPage() {
  const navigate = useNavigate();
  const { data, loading, refresh } = useAsync(getSettlementLogs);
  const { filters, setFilter } = useFilters({ query: "", status: "ALL" });
  const summary = data?.summary;
  const rows = useMemo(() => filterRows(data?.rows ?? [], filters, { searchFields }), [data, filters]);

  const exportCsv = () =>
    exportToCsv(
      "settlement-logs.csv",
      ["Date/Time", "Reference ID", "Request Amount", "Settled Amount", "Status"],
      rows.map((r) => [r.createdAt, r.id, r.requestAmount, r.settledAmount, r.status])
    );

  return (
    <div className="logs-page">
      <PageHeader
        title="Settlement Logs"
        subtitle="Track your withdrawal requests and fund movements"
        actions={
          <>
            <button className="icon-btn" onClick={refresh} aria-label="Refresh"><RefreshCw size={18} /></button>
            <button className="btn-dark" onClick={() => navigate("/add-transfer2w")}>
              <ArrowUpRight size={16} /> New Request
            </button>
          </>
        }
      />

      <div className="notice">
        <Info size={18} />
        <span>
          <strong>Auto-settlement is on.</strong> Every 20 minutes, your available balance is automatically transferred
          to your Payout wallet — no manual request needed.
        </span>
      </div>

      {summary && (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-label">WALLET BALANCE</div>
            <div className="summary-value">{formatINR(summary.walletBalance)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">AVAILABLE FOR SETTLEMENT</div>
            <div className="summary-value green">{formatINR(summary.availableForSettlement)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">PENDING CLEARANCE</div>
            <div className="summary-value orange">{formatINR(summary.pendingClearance)}</div>
          </div>
        </div>
      )}

      <div className="settlement-filters">
        <SearchBox value={filters.query} onChange={(v) => setFilter("query", v)} placeholder="Search by Settlement ID..." />
        <div className="input-box">
          <select value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
            {SETTLEMENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s === "ALL" ? "All Status" : s}</option>
            ))}
          </select>
        </div>
        <button className="btn-outline" onClick={exportCsv}><Download size={16} /> Export CSV</button>
      </div>

      <div className="log-card">
        <table className="log-table">
          <thead>
            <tr>
              <th>DATE &amp; TIME</th>
              <th>REFERENCE ID</th>
              <th className="right">REQUEST AMOUNT</th>
              <th className="right">SETTLED AMOUNT</th>
              <th>STATUS</th>
              <th className="right">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <EmptyRow colSpan={6} message="Loading..." />
            ) : rows.length === 0 ? (
              <EmptyRow colSpan={6} message="No settlements found." />
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td className="muted">{formatDateTime(r.createdAt)}</td>
                  <td className="mono">{r.id}</td>
                  <td className="right">{formatINR(r.requestAmount)}</td>
                  <td className="right bold">{formatINR(r.settledAmount)}</td>
                  <td><StatusPill status={r.status} /></td>
                  <td className="right"><button className="btn-outline small">VIEW</button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
