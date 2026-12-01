import { useNavigate } from "react-router-dom";
import { Landmark, RefreshCw, Plus, ShieldCheck, CreditCard } from "lucide-react";
import useAsync from "../hooks/useAsync";
import { getBankAccounts } from "../services/accountService";
import { maskAccount } from "../utils/format";

export default function BankAccountsPage() {
  const navigate = useNavigate();
  const { data, loading, refresh } = useAsync(getBankAccounts);
  const accounts = data ?? [];

  return (
    <div className="logs-page">
      <button className="back-link" onClick={() => navigate("/dashboard")}>← Back</button>

      <div className="title-row">
        <div className="title-left">
          <div className="title-icon"><Landmark size={24} /></div>
          <div>
            <h1 className="form-title">Bank Accounts</h1>
            <p className="form-subtitle">Manage settlement destinations</p>
          </div>
        </div>
        <div className="title-actions">
          <button className="btn-outline" onClick={refresh}><RefreshCw size={16} /> Refresh</button>
          <button className="btn-dark" onClick={() => navigate("/add-new-bank")}>
            <Plus size={16} /> ADD BANK
          </button>
        </div>
      </div>

      <div className="form-card list-card accent-green">
        <div className="list-head">
          <div>
            <h3>Registered Bank List</h3>
            <p>Active bank accounts linked to your client profile</p>
          </div>
          <span className="secure-pill"><ShieldCheck size={14} /> Secure Records</span>
        </div>

        {loading ? (
          <div className="list-empty"><p>Loading...</p></div>
        ) : accounts.length === 0 ? (
          <div className="list-empty">
            <div className="empty-icon"><CreditCard size={28} /></div>
            <h2>No bank accounts found</h2>
            <p>You have not added any bank account yet. Add your first bank account to start receiving settlements.</p>
            <button className="btn-dark" onClick={() => navigate("/add-new-bank")}>
              <Plus size={16} className="green-icon" /> ADD FIRST BANK
            </button>
          </div>
        ) : (
          <div className="bank-list">
            {accounts.map((a) => (
              <div key={a.id} className="bank-item">
                <div className="bank-avatar"><Landmark size={18} /></div>
                <div>
                  <div className="bold">{a.beneficiaryName}</div>
                  <div className="sub-text">{a.institution}</div>
                </div>
                <div className="right-col">
                  <div className="mono">{maskAccount(a.accountNumber)}</div>
                  <div className="sub-text mono">{a.ifsc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="list-foot">
          <ShieldCheck size={14} /> Encrypted data transmission • Verified settlement records
        </div>
      </div>
    </div>
  );
}
