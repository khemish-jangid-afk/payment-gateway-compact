import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, Lock, Landmark, Building2, User, Hash, ShieldCheck, Send, KeyRound } from "lucide-react";
import BackLink from "../components/ui/BackLink";
import AlertBox from "../components/ui/AlertBox";
import AmountInput from "../components/ui/AmountInput";
import TextField from "../components/ui/TextField";
import FooterNote from "../components/ui/FooterNote";
import { verifyPayoutApiKey, initiatePayout } from "../services/paymentService";
import { MANUAL_ENTRY } from "../utils/constants";
import { formatINR } from "../utils/format";
import { validatePayoutForm } from "../utils/validators";

const EMPTY_FORM = { beneficiaryName: "", accountNumber: "", ifsc: "", amount: "" };

const keyHint = {
  idle: "Enter valid API key to load saved details & balance",
  checking: "Verifying API key...",
  valid: "API key verified",
  invalid: "API key invalid hai",
};

export default function ManualPayoutPage() {
  const navigate = useNavigate();
  const [apiKey, setApiKey] = useState("");
  const [keyStatus, setKeyStatus] = useState("idle"); // idle | checking | valid | invalid
  const [wallet, setWallet] = useState({ available: null, locked: null });
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState(MANUAL_ENTRY);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const verifyKey = async () => {
    if (!apiKey.trim()) {
      setKeyStatus("idle");
      return;
    }
    setKeyStatus("checking");
    try {
      const res = await verifyPayoutApiKey(apiKey);
      if (!res) {
        setKeyStatus("invalid");
        setWallet({ available: null, locked: null });
        setAccounts([]);
        return;
      }
      setKeyStatus("valid");
      setWallet({ available: res.available, locked: res.locked });
      setAccounts(res.accounts);
    } catch (error) {
      setKeyStatus("invalid");
      setWallet({ available: null, locked: null });
      setAccounts([]);
      setMessage({ tone: "error", text: error?.details?.details?.message || error.message || "API key verify nahi hui. DivinePay response ya API key header check karein." });
    }
  };

  const pickAccount = (id) => {
    setSelected(id);
    if (id === MANUAL_ENTRY) {
      setForm(EMPTY_FORM);
      return;
    }
    const acc = accounts.find((a) => a.id === id);
    if (acc) {
      setForm({ beneficiaryName: acc.beneficiaryName, accountNumber: acc.accountNumber, ifsc: acc.ifsc, amount: "" });
    }
  };

  const updateForm = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    if (keyStatus !== "valid") {
      setMessage({ tone: "error", text: "Please enter a valid API key first." });
      return;
    }
    const err = validatePayoutForm(form, wallet.available);
    if (err) {
      setMessage({ tone: "error", text: err });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await initiatePayout({ apiKey, ...form });
      setMessage({ tone: "success", text: `Transfer request submitted (${res.id}).` });
      setForm(EMPTY_FORM);
      setSelected(MANUAL_ENTRY);
    } catch {
      setMessage({ tone: "error", text: "The transfer failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page" style={{ maxWidth: 720 }}>
      <BackLink label="Back" onClick={() => navigate("/dashboard")} />

      <h1 className="form-title">Instant Payout</h1>
      <p className="form-subtitle">Request fund disbursement • bank transfer</p>

      <div className="stat-row">
        <div className="stat-mini">
          <div className="label"><Wallet size={14} /> AVAILABLE FUNDS</div>
          <div className="value green">{formatINR(wallet.available)}</div>
        </div>
        <div className="stat-mini">
          <div className="label"><Lock size={14} /> LOCKED FUNDS</div>
          <div className="value muted">{formatINR(wallet.locked)}</div>
        </div>
      </div>

      <div className="form-card">
        <div className="tab-row">
          <button className="tab-active"><Landmark size={16} /> BANK ACCOUNT</button>
        </div>

        <TextField
          label="API KEY"
          icon={KeyRound}
          placeholder="Enter your production API key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          onBlur={verifyKey}
          onKeyDown={(e) => e.key === "Enter" && verifyKey()}
          hint={keyHint[keyStatus]}
        />

        <div className="form-field">
          <label className="form-label">SAVED BANK ACCOUNTS</label>
          <div className="field-box">
            <Building2 size={16} className="field-icon" />
            <select value={selected} onChange={(e) => pickAccount(e.target.value)}>
              <option value={MANUAL_ENTRY}>Manual bank entry</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.beneficiaryName} · {a.institution}</option>
              ))}
            </select>
          </div>
          <p className="field-hint">Auto-loads saved bank accounts after valid API key.</p>
        </div>

        <div className="two-col">
          <TextField label="BENEFICIARY NAME" icon={User} placeholder="Enter account holder name"
            value={form.beneficiaryName} onChange={(e) => updateForm("beneficiaryName", e.target.value)} />
          <TextField label="ACCOUNT NUMBER" icon={Hash} placeholder="Enter beneficiary account number"
            value={form.accountNumber} onChange={(e) => updateForm("accountNumber", e.target.value)} />
        </div>

        <TextField label="IFSC / BANK CODE" icon={ShieldCheck} placeholder="Enter IFSC or routing code"
          value={form.ifsc} onChange={(e) => updateForm("ifsc", e.target.value)} />

        <label className="form-label">AMOUNT</label>
        <AmountInput value={form.amount} onChange={(v) => updateForm("amount", v)} />
        <p className="field-hint">* Transaction fees may apply as per your tier.</p>

        <button className="btn-submit blue" onClick={submit} disabled={submitting}>
          <Send size={18} /> INITIATE BANK TRANSFER
        </button>

        {message && <AlertBox tone={message.tone}>{message.text}</AlertBox>}
      </div>

      <FooterNote text="TERMINAL DISBURSEMENT GATEWAY • 2026" />
    </div>
  );
}
