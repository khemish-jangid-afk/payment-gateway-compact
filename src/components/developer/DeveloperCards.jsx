import { useState } from "react";
import {
  KeyRound, Eye, EyeOff, Copy, RefreshCw, AlertTriangle, Globe, Server, ArrowUpFromLine,
  Network, Pencil, Lock, ShieldCheck, Shield, Plus, X, BookOpen, ExternalLink, Headphones, MessageCircle,
} from "lucide-react";
import useCopy from "../../hooks/useCopy";
import { maskSecret } from "../../utils/format";
import { isValidIPv4 } from "../../utils/validators";
import { MAX_IPS } from "../../utils/constants";

export function ApiKeyCard({ apiKey, onRegenerate }) {
  const [show, setShow] = useState(false);
  const { copiedKey, copy } = useCopy();
  return (
    <section className="dev-card accent-card">
      <div className="card-head">
        <div className="card-head-left">
          <h2><KeyRound size={20} /> API Key</h2>
          <p className="caps-sub">PRODUCTION ENVIRONMENT</p>
        </div>
        <span className="tag authorized">AUTHORIZED</span>
      </div>
      <div className="key-row">
        <code className="key-value">{show ? apiKey : maskSecret(apiKey)}</code>
        <div className="key-actions">
          <button className="icon-btn" onClick={() => setShow((v) => !v)} aria-label="Toggle key visibility">
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
          <button className="btn-dark" onClick={() => copy(apiKey, "apikey")}>
            <Copy size={14} /> {copiedKey === "apikey" ? "COPIED" : "COPY"}
          </button>
          <button className="btn-purple" onClick={onRegenerate}>
            <RefreshCw size={15} /> Regenerate
          </button>
        </div>
      </div>
      <div className="alert warning">
        <AlertTriangle size={16} />
        <span>
          <strong>SECURITY WARNING:</strong> This key is for server-side use only. Never expose this key in public
          repositories, frontend code, or shared documents.
        </span>
      </div>
    </section>
  );
}

export function EndpointsCard({ endpoints }) {
  const { copiedKey, copy } = useCopy();
  const icons = { payin: Server, payout: ArrowUpFromLine };
  return (
    <section className="dev-card">
      <h2 className="section-title"><Globe size={20} /> API Gateway Endpoints</h2>
      {endpoints.map((ep) => {
        const Icon = icons[ep.id] ?? Server;
        return (
          <div key={ep.id} className="endpoint-block">
            <p className="field-label">{ep.label}</p>
            <div className="endpoint-row">
              <div className="endpoint-url">
                <Icon size={16} />
                <span>{ep.url}</span>
              </div>
              <button className="btn-light" onClick={() => copy(ep.url, ep.id)}>
                <Copy size={13} /> {copiedKey === ep.id ? "COPIED" : "COPY LINK"}
              </button>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function WebhookUrlCard({ url, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const start = () => {
    setDraft(url);
    setEditing(true);
  };

  const save = async () => {
    await onSave(draft);
    setEditing(false);
  };

  return (
    <section className="dev-card">
      <div className="card-head">
        <h2 className="section-title"><Network size={20} /> Event Webhook URL</h2>
        {!editing && (
          <button className="btn-light small" onClick={start}>
            <Pencil size={13} /> EDIT
          </button>
        )}
      </div>
      <p className="caps-sub">WE WILL POST PAYMENT STATUS UPDATES TO THIS URL.</p>

      {editing ? (
        <div className="inline-form">
          <input
            className="text-input mono"
            value={draft}
            placeholder="https://yourdomain.com/webhooks/payments"
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="btn-dark" onClick={save}>SAVE</button>
          <button className="btn-light" onClick={() => setEditing(false)}>CANCEL</button>
        </div>
      ) : (
        <div className="mono-box">{url || "Not configured"}</div>
      )}
    </section>
  );
}

export function WebhookSecretCard({ secret }) {
  const [show, setShow] = useState(false);
  const { copiedKey, copy } = useCopy();
  return (
    <section className="dev-card">
      <h2 className="section-title"><Lock size={20} /> Webhook Signing Secret</h2>
      <p className="caps-sub">
        WE SIGN EVERY WEBHOOK WITH THIS SECRET (HMAC-SHA256) IN THE <code>x-divinepay-signature</code> HEADER. USE IT
        TO VERIFY THE WEBHOOK IS REALLY FROM US.
      </p>
      <div className="key-row">
        <code className="key-value">{show ? secret : maskSecret(secret)}</code>
        <div className="key-actions">
          <button className="icon-btn" onClick={() => setShow((v) => !v)} aria-label="Toggle secret visibility">
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
          <button className="btn-dark" onClick={() => copy(secret, "secret")}>
            <Copy size={14} /> {copiedKey === "secret" ? "COPIED" : "COPY"}
          </button>
        </div>
      </div>
      <div className="alert info">
        <ShieldCheck size={16} />
        <span>
          Verifying the signature is optional but recommended. Keep this secret server-side only. See the webhook docs
          for a ready verify sample.
        </span>
      </div>
    </section>
  );
}

export function IpWhitelistCard({ ips, onAdd, onRemove }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const add = async () => {
    const ip = value.trim();
    if (!isValidIPv4(ip)) {
      setError("Enter a valid IPv4 address (e.g. 103.22.11.4)");
      return;
    }
    if (ips.length >= MAX_IPS) {
      setError(`Maximum ${MAX_IPS} IP addresses are allowed`);
      return;
    }
    if (ips.includes(ip)) {
      setError("This IP address has already been added");
      return;
    }
    await onAdd(ip);
    setValue("");
    setError("");
  };

  return (
    <section className="dev-card">
      <h2 className="section-title"><Shield size={20} /> Authorized IP Addresses</h2>
      <p className="caps-sub">ADD YOUR SERVER IPS (MAXIMUM {MAX_IPS}). PAYOUT API WORKS ONLY FROM A WHITELISTED IP.</p>

      <div className="inline-form">
        <input
          className="text-input mono"
          value={value}
          placeholder="e.g. 103.22.11.4"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="btn-dark" onClick={add}><Plus size={14} /> ADD</button>
      </div>
      {error && <p className="field-error">{error}</p>}

      {ips.length === 0 ? (
        <div className="empty-box">NO IP ADDED — PAYOUT API WILL NOT WORK UNTIL YOU ADD ONE</div>
      ) : (
        <div className="ip-list">
          {ips.map((ip) => (
            <div key={ip} className="ip-item">
              <span className="mono">{ip}</span>
              <button className="icon-btn small" onClick={() => onRemove(ip)} aria-label="Remove IP">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function DevDocsCard() {
  return (
    <section className="docs-card">
      <BookOpen size={30} className="docs-icon" />
      <h3>DEV DOCS</h3>
      <p>COMPREHENSIVE INTEGRATION GUIDES, REQUEST SAMPLES, AND RESPONSE OBJECT SCHEMAS.</p>
      <a className="docs-link" href="#" onClick={(e) => e.preventDefault()}>
        EXPLORE API REFERENCE <ExternalLink size={12} />
      </a>
    </section>
  );
}

export function SystemNodes({ status }) {
  return (
    <section className="side-card">
      <p className="caps-sub">SYSTEM NODES</p>
      <div className="node-row">
        <span>GATEWAY UPTIME</span>
        <strong className="green">{status.uptime ? `${status.uptime} ONLINE` : "—"}</strong>
      </div>
      <div className="node-row">
        <span>NODE LATENCY</span>
        <strong>{status.latency ? `${status.latency}MS OPTIMAL` : "—"}</strong>
      </div>
    </section>
  );
}

export function TechSupport() {
  return (
    <section className="side-card">
      <Headphones size={24} className="support-icon" />
      <h3>TECHNICAL SUPPORT</h3>
      <p className="caps-sub">CONTACT OUR DEVELOPER RELATIONS TEAM FOR INTEGRATION ASSISTANCE.</p>
      <button className="btn-whatsapp">
        <MessageCircle size={14} /> WHATSAPP CONNECT
      </button>
    </section>
  );
}
