import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, RefreshCw, TrendingUp } from "lucide-react";
import BackLink from "../components/ui/BackLink";
import AlertBox from "../components/ui/AlertBox";
import AmountInput from "../components/ui/AmountInput";
import FooterNote from "../components/ui/FooterNote";
import useAsync from "../hooks/useAsync";
import { getAvailableToSettle, requestSettlement } from "../services/accountService";
import { PERCENT_OPTIONS } from "../utils/constants";
import { validateSettlementAmount } from "../utils/validators";
import { formatINR } from "../utils/format";

export default function FundSettlementPage() {
  const navigate = useNavigate();
  const { data: fetched, loading, refresh } = useAsync(getAvailableToSettle);
  const available = fetched ?? 0;

  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const numeric = Number(amount) || 0;

  const submit = async () => {
    const err = validateSettlementAmount(numeric, available);
    if (err) {
      setMessage({ tone: "error", text: err });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const req = await requestSettlement(numeric);
      setMessage({ tone: "success", text: `Request ${req.id} was submitted successfully.` });
      setAmount("");
      refresh();
    } catch {
      setMessage({ tone: "error", text: "The request failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page">
      <BackLink label="Back to Logs" onClick={() => navigate("/transfer2w-logs")} />

      <h1 className="form-title">Fund Settlement</h1>
      <p className="form-subtitle">Move funds to your bank account</p>

      <div style={{ marginTop: 28 }}>
        <AlertBox tone="info" title="AUTO-SETTLEMENT IS ON">
          Every 20 minutes, your available balance is automatically transferred to your Payout wallet. Manual settlement
          is optional.
        </AlertBox>
      </div>

      <div className="form-card balance-row">
        <div className="wallet-icon"><Wallet size={22} /></div>
        <div>
          <div className="form-label" style={{ marginBottom: 0 }}>AVAILABLE TO SETTLE</div>
          <div className="balance-value">{formatINR(available)}</div>
        </div>
        <button className="icon-btn refresh" onClick={refresh} aria-label="Refresh balance"
          style={{ border: "none", background: "transparent" }}>
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="form-card accent-top">
        <label className="form-label">TRANSFER AMOUNT (INR)</label>
        <AmountInput value={amount} onChange={setAmount} />

        <div className="pct-grid" style={{ marginTop: 14 }}>
          {PERCENT_OPTIONS.map((p) => (
            <button key={p} className="pct-btn" disabled={loading}
              onClick={() => setAmount(String(Math.floor((available * p) / 100)))}>
              {p}%
            </button>
          ))}
        </div>

        <button className="btn-submit green" onClick={submit} disabled={submitting || !amount}>
          PROCESS REQUEST <TrendingUp size={18} />
        </button>

        {message && <AlertBox tone={message.tone}>{message.text}</AlertBox>}

        <p className="form-note">
          Note: Settlements are processed to your primary linked bank account. Average processing time is 4-8 business hours.
        </p>
      </div>

      <FooterNote text="INTERNAL DISTRIBUTION • 2026" />
    </div>
  );
}
