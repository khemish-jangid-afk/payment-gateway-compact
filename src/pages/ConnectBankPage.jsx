import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Building2, Hash, ShieldCheck, Plus } from "lucide-react";
import BackLink from "../components/ui/BackLink";
import AlertBox from "../components/ui/AlertBox";
import TextField from "../components/ui/TextField";
import FooterNote from "../components/ui/FooterNote";
import { addBankAccount } from "../services/accountService";
import { validateBankForm } from "../utils/validators";

const EMPTY_FORM = { beneficiaryName: "", institution: "", accountNumber: "", ifsc: "" };

export default function ConnectBankPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const update = (key, value) => {
    let v = value;
    if (key === "accountNumber") v = value.replace(/\D/g, "");
    if (key === "ifsc") v = value.toUpperCase();
    setForm((f) => ({ ...f, [key]: v }));
  };

  const submit = async () => {
    const err = validateBankForm(form);
    if (err) {
      setMessage({ tone: "error", text: err });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      await addBankAccount({
        beneficiaryName: form.beneficiaryName.trim(),
        institution: form.institution.trim(),
        accountNumber: form.accountNumber,
        ifsc: form.ifsc.trim(),
      });
      navigate("/my-accounts");
    } catch {
      setMessage({ tone: "error", text: "The bank account could not be saved. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page">
      <BackLink label="Back to List" onClick={() => navigate("/my-accounts")} />

      <h1 className="form-title">Connect Bank</h1>
      <p className="form-subtitle">Configure settlement destination</p>

      <div className="form-card accent-green" style={{ marginTop: 36 }}>
        <TextField label="BENEFICIARY NAME" icon={User} placeholder="Full name as per bank records"
          value={form.beneficiaryName} onChange={(e) => update("beneficiaryName", e.target.value)} />
        <TextField label="INSTITUTION NAME" icon={Building2} placeholder="Ex: HDFC Bank, ICICI, etc."
          value={form.institution} onChange={(e) => update("institution", e.target.value)} />
        <div className="two-col">
          <TextField label="ACCOUNT NUMBER" icon={Hash} placeholder="Enter numbers only" inputMode="numeric"
            value={form.accountNumber} onChange={(e) => update("accountNumber", e.target.value)} />
          <TextField label="IFSC REFERENCE" icon={ShieldCheck} placeholder="ABCD0123456"
            value={form.ifsc} onChange={(e) => update("ifsc", e.target.value)} />
        </div>

        <button className="btn-submit green" onClick={submit} disabled={submitting}>
          <Plus size={18} /> REGISTER BANK ACCOUNT
        </button>

        {message && <AlertBox tone={message.tone}>{message.text}</AlertBox>}

        <div className="form-foot">
          <ShieldCheck size={14} /> Encrypted data transmission • Verified settlement node
        </div>
      </div>

      <FooterNote text="TERMINAL SECURITY PROTOCOLS • 2026" />
    </div>
  );
}
