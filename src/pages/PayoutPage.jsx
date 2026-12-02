import { useMemo, useState } from "react";
import { RefreshCw, Download } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import SearchBox from "../components/ui/SearchBox";
import EmptyRow from "../components/ui/EmptyRow";
import StatusPill from "../components/ui/StatusPill";
import useAsync from "../hooks/useAsync";
import useFilters from "../hooks/useFilters";
import { getPayoutLogs } from "../services/paymentService";
import { PAYOUT_STATUSES } from "../utils/constants";
import { filterRows } from "../utils/filters";
import { formatDateTime, formatINR, maskAccount } from "../utils/format";
import { exportToCsv } from "../utils/csv";

const searchFields = (r) => [r.orderId, r.beneficiaryName, r.accountNumber];

const detailLabel = (key) => key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase()).replace(/_/g, " ");

export default function PayoutPage() {
  const [selectedRow, setSelectedRow] = useState(null);
  const { data, loading, refresh } = useAsync(getPayoutLogs);
  const { filters, setFilter } = useFilters({ query: "", status: "ALL", from: "", to: "" });
  const rows = useMemo(() => filterRows(data ?? [], filters, { searchFields }), [data, filters]);

  const exportCsv = () =>
    exportToCsv(
      "payout-logs.csv",
      ["Date/Time", "Order ID", "Beneficiary", "Bank", "Account", "IFSC", "Debit Amount", "Fee", "Status"],
      rows.map((r) => [r.createdAt, r.orderId, r.beneficiaryName, r.bankName, r.accountNumber, r.ifsc, r.debitAmount, r.fee, r.status])
    );

  return (
    <div className="logs-page">
      <PageHeader
        title="Payout Logs"
        subtitle="Settlement history"
        actions={
          <>
            <button className="icon-btn" onClick={refresh} aria-label="Refresh"><RefreshCw size={18} /></button>
            <button className="btn-primary" onClick={exportCsv}><Download size={16} /> Export CSV</button>
          </>
        }
      />

      <div className="filter-grid">
        <SearchBox value={filters.query} onChange={(v) => setFilter("query", v)} placeholder="Order ID or Account..." />
        <div className="input-box">
          <select value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
            {PAYOUT_STATUSES.map((s) => (
              <option key={s} value={s}>{s === "ALL" ? "All Status" : s}</option>
            ))}
          </select>
        </div>
        <div className="input-box">
          <input type="date" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} />
        </div>
        <div className="input-box">
          <input type="date" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} />
        </div>
      </div>

      <div className="log-card">
        <table className="log-table">
          <thead>
            <tr>
              <th>DATE / TIME</th>
              <th>BENEFICIARY</th>
              <th>BANK DETAILS</th>
              <th className="right">DEBIT AMOUNT</th>
              <th className="right">FEE</th>
              <th>STATUS</th>
              <th className="right">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <EmptyRow colSpan={7} message="Loading..." />
            ) : rows.length === 0 ? (
              <EmptyRow colSpan={7} message="No records found." />
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td><span className="table-date">{formatDateTime(r.createdAt)}</span></td>
                  <td>
                    <div className="bold">{r.beneficiaryName}</div>
                    <div className="order-ref mono">{r.orderId}</div>
                  </td>
                  <td>
                    <div>{r.bankName}</div>
                    <div className="sub-text mono">{maskAccount(r.accountNumber)} · {r.ifsc}</div>
                  </td>
                  <td className="right bold amount-negative">{r.debitAmount == null ? formatINR(r.debitAmount) : <><span className="amount-sign">−</span>{formatINR(r.debitAmount)}</>}</td>
                  <td className="right amount-negative">{r.fee == null ? formatINR(r.fee) : <><span className="amount-sign">−</span>{formatINR(r.fee)}</>}</td>
                  <td><StatusPill status={r.status} /></td>
                  <td className="right"><button className="btn-outline small" onClick={() => setSelectedRow(r)}>VIEW</button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {selectedRow && <div className="details-drawer"><div className="details-card"><button className="details-close" onClick={() => setSelectedRow(null)}>×</button><h3>Payout Details</h3><div className="details-grid">{Object.entries(selectedRow).filter(([key, value]) => key !== "id" && value !== null && value !== "").map(([key, value]) => <div className="detail-item" key={key}><span>{detailLabel(key)}</span><strong>{typeof value === "object" ? JSON.stringify(value) : String(value)}</strong></div>)}</div></div></div>}
    </div>
  );
}
