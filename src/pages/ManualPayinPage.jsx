import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Send, Info } from "lucide-react";
import BackLink from "../components/ui/BackLink";
import AlertBox from "../components/ui/AlertBox";
import AmountInput from "../components/ui/AmountInput";
import TextField from "../components/ui/TextField";
import FooterNote from "../components/ui/FooterNote";
import useAsync from "../hooks/useAsync";
import { getManualApiKey, createPaymentLink } from "../services/paymentService";
import { maskApiKey } from "../utils/format";
import { validatePayinAmount } from "../utils/validators";

export default function ManualPayinPage() {
  const navigate = useNavigate();
  const { data: apiKey, loading: apiKeyLoading } = useAsync(getManualApiKey);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const createLink = async () => {
    const value = Number(amount) || 0;
    const err = validatePayinAmount(value);
    if (err) {
      setMessage({ tone: "error", text: err });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      await createPaymentLink(value);
      setMessage({ tone: "success", text: "Payment link created successfully in this terminal." });
    } catch {
      setMessage({ tone: "error", text: "The payment link could not be created. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page">
      <BackLink label="Back" onClick={() => navigate("/dashboard")} />

      <h1 className="form-title">Manual Pay-In</h1>
      <p className="form-subtitle">Generate instant collection link</p>

      <div className="form-card" style={{ marginTop: 36 }}>
        <TextField
          label="API KEY"
          icon={KeyRound}
          value={apiKeyLoading ? "Fetching API key..." : (apiKey ? maskApiKey(apiKey) : "Not available")}
          readOnly
          tabIndex={-1}
          className="fetched-value"
          aria-label="Fetched API key"
        />

        <label className="form-label">TRANSACTION AMOUNT (INR)</label>
        <AmountInput value={amount} onChange={setAmount} accent="#10b981" />

        <button className="btn-submit green" onClick={createLink} disabled={submitting || !amount}>
          <Send size={18} /> CREATE PAYMENT LINK
        </button>

        {message && <AlertBox tone={message.tone}>{message.text}</AlertBox>}

        <p className="form-note inline" style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          The payment link is created locally and will not open an external website.
        </p>
      </div>

      <FooterNote text="INTERNAL TERMINAL ACCESS • 2026" />
    </div>
  );
}
