import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, Mail, Phone, RefreshCw, Pencil, ShieldCheck, CheckCircle2, Globe, CalendarDays, QrCode, Lock, Wallet, Percent, Network,
} from "lucide-react";
import useAsync from "../hooks/useAsync";
import { getProfile, changePassword, beginTwoFactorSetup, verifyTwoFactor } from "../services/accountService";
import BackLink from "../components/ui/BackLink";
import AlertBox from "../components/ui/AlertBox";
import TextField from "../components/ui/TextField";
import FooterNote from "../components/ui/FooterNote";
import { formatLongDate } from "../utils/format";
import { validatePasswordChange, isValidOtp } from "../utils/validators";

const EMPTY_PW = { currentPassword: "", newPassword: "", confirmPassword: "" };

function InfoCard({ icon: Icon, tone, label, value }) {
  return (
    <div className="info-card">
      <span className={`info-icon ${tone}`}><Icon size={18} /></span>
      <div>
        <div className="info-label">{label}</div>
        <div className="info-value">{value}</div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { data: profile, setData: setProfile, loading, refresh } = useAsync(getProfile);

  const [showPassword, setShowPassword] = useState(false);
  const [pwForm, setPwForm] = useState(EMPTY_PW);
  const [pwMessage, setPwMessage] = useState(null);
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const [twoFaSetup, setTwoFaSetup] = useState(false);
  const [twoFaSecret, setTwoFaSecret] = useState("");
  const [otp, setOtp] = useState("");
  const [otpMessage, setOtpMessage] = useState(null);

  if (loading || !profile) return <div className="loading">Loading...</div>;

  const togglePassword = () => {
    setShowPassword((v) => !v);
    setPwMessage(null);
  };

  const submitPassword = async () => {
    const err = validatePasswordChange(pwForm);
    if (err) {
      setPwMessage({ tone: "error", text: err });
      return;
    }
    setPwSubmitting(true);
    setPwMessage(null);
    try {
      await changePassword(pwForm);
      setPwForm(EMPTY_PW);
      setPwMessage({ tone: "success", text: "Password updated successfully." });
    } catch {
      setPwMessage({ tone: "error", text: "The password could not be updated. Please try again." });
    } finally {
      setPwSubmitting(false);
    }
  };

  const startTwoFa = async () => {
    const { secret } = await beginTwoFactorSetup();
    setTwoFaSecret(secret);
    setTwoFaSetup(true);
    setOtpMessage(null);
  };

  const cancelTwoFa = () => {
    setTwoFaSetup(false);
    setOtp("");
    setOtpMessage(null);
  };

  const verifyTwoFa = async () => {
    if (!isValidOtp(otp)) {
      setOtpMessage({ tone: "error", text: "Enter the 6-digit code." });
      return;
    }
    try {
      setProfile(await verifyTwoFactor(otp.trim()));
      setTwoFaSetup(false);
      setOtp("");
      setOtpMessage({ tone: "success", text: "Two-factor authentication has been enabled." });
    } catch {
      setOtpMessage({ tone: "error", text: "The code is incorrect. Please try again." });
    }
  };

  return (
    <div className="profile-page">
      <BackLink label="Back" onClick={() => navigate("/dashboard")} />

      <div className="title-row">
        <div>
          <h1 className="form-title">Account Profile</h1>
          <p className="form-subtitle">Merchant terminal identity</p>
        </div>
        <div className="title-actions">
          <button className="icon-btn" onClick={refresh} aria-label="Refresh"><RefreshCw size={18} /></button>
          <span className="pill-active">{profile.terminalStatus || "—"}</span>
        </div>
      </div>

      <div className="form-card accent-left identity">
        <div className="avatar-box"><User size={36} /></div>
        <div className="identity-info">
          <h2>{profile.merchantName}</h2>
          <div className="chips">
            <span className="chip"><Mail size={13} /> {profile.email}</span>
            <span className="chip"><Phone size={13} /> {profile.phone}</span>
          </div>
        </div>
        <button className="btn-dark" onClick={togglePassword}>
          <Pencil size={14} /> CHANGE PASSWORD
        </button>
      </div>

      {showPassword && (
        <div className="form-card accent-left-purple">
          <h3 className="section-heading">CHANGE PASSWORD</h3>
          <TextField label="CURRENT PASSWORD" type="password" placeholder="Enter current password"
            value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          <TextField label="NEW PASSWORD" type="password" placeholder="Minimum 8 characters"
            value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          <TextField label="CONFIRM NEW PASSWORD" type="password" placeholder="Re-enter new password"
            value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
          <button className="btn-submit blue" onClick={submitPassword} disabled={pwSubmitting}>UPDATE PASSWORD</button>
          {pwMessage && <AlertBox tone={pwMessage.tone}>{pwMessage.text}</AlertBox>}
        </div>
      )}

      <div className="info-grid">
        <InfoCard icon={ShieldCheck} tone="green" label="TERMINAL STATUS" value={profile.terminalStatus} />
        <InfoCard icon={CheckCircle2} tone="indigo" label="VERIFICATION STATUS" value={profile.verificationStatus} />
        <InfoCard icon={Globe} tone="cyan" label="APPLICATION NAME" value={profile.applicationName} />
        <InfoCard icon={CalendarDays} tone="slate" label="ONBOARDING DATE" value={formatLongDate(profile.onboardingDate)} />
        <InfoCard icon={Wallet} tone="green" label="PAY-IN BALANCE" value={profile.payinBalance} />
        <InfoCard icon={Wallet} tone="indigo" label="PAYOUT BALANCE" value={profile.payoutBalance} />
        <InfoCard icon={Percent} tone="cyan" label="PAYMENT COMMISSION" value={`${profile.paymentCommission} ${profile.paymentCommissionType}`} />
        <InfoCard icon={Percent} tone="slate" label="PAYOUT COMMISSION" value={`${profile.payoutCommission} ${profile.payoutCommissionType}`} />
      </div>

      <div className="form-card profile-details-card">
        <h3 className="section-heading">ACCOUNT DETAILS</h3>
        <div className="profile-detail-grid">
          <div><span>AGENT</span><strong>{profile.agentName || "—"}</strong></div>
          <div><span>AGENT EMAIL</span><strong>{profile.agentEmail || "—"}</strong></div>
          <div><span>ALLOWED IP ADDRESSES</span><strong>{profile.allowedIps.length ? profile.allowedIps.join(", ") : "None"}</strong></div>
          <div><span>2FA STATUS</span><strong>{profile.twoFactorEnabled ? "Enabled" : "Disabled"}</strong></div>
        </div>
      </div>

      <div className="form-card accent-left-purple twofa">
        <div className="twofa-head">
          <div className="twofa-label"><ShieldCheck size={16} /> GOOGLE AUTHENTICATOR</div>
          {profile.twoFactorEnabled ? (
            <span className="pill-enabled">ENABLED</span>
          ) : (
            <span className="pill-not-enabled">NOT ENABLED</span>
          )}
        </div>
        <p className="twofa-desc">Protect your account using a time-based one-time password.</p>

        <div className="twofa-box">
          {profile.twoFactorEnabled ? (
            <p className="twofa-done">Two-factor authentication is active on your account.</p>
          ) : !twoFaSetup ? (
            <div className="twofa-row">
              <div className="qr-icon"><QrCode size={22} /></div>
              <div>
                <h4>Set up two-factor authentication</h4>
                <p>Generate a QR code and scan it using Google Authenticator.</p>
                <button className="btn-purple" onClick={startTwoFa}>
                  <ShieldCheck size={14} /> ENABLE 2FA
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h4>Enter this key in Google Authenticator</h4>
              <div className="secret-key">{twoFaSecret}</div>
              <TextField label="6-DIGIT CODE" placeholder="000000" inputMode="numeric" maxLength={6}
                value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
              <div className="twofa-actions">
                <button className="btn-purple" onClick={verifyTwoFa}>VERIFY &amp; ENABLE</button>
                <button className="btn-light" onClick={cancelTwoFa}>CANCEL</button>
              </div>
            </div>
          )}
        </div>

        {otpMessage && <AlertBox tone={otpMessage.tone}>{otpMessage.text}</AlertBox>}
      </div>

      <div className="form-card security-card">
        <div className="security-row">
          <div className="security-left">
            <div className="lock-box"><Lock size={20} /></div>
            <div>
              <div className="security-title">SECURITY PROTOCOLS</div>
              <div className="security-sub">UPDATE YOUR ACCOUNT PASSWORD</div>
            </div>
          </div>
          <button className="btn-outline" onClick={togglePassword}>MODIFY PASSWORD</button>
        </div>
      </div>

      <FooterNote text="INTERNAL TERMINAL ACCESS • 2026" />
    </div>
  );
}
