import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { login, logout } from "../services/apiClient";

const SESSION_KEY = "payment_gateway_session";

export function isAuthenticated() {
  return Boolean(getSession()?.token);
}

export function signOut() {
  const session = getSession();
  if (session?.token) logout(session.token).catch(() => {});
  localStorage.removeItem(SESSION_KEY);
}

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session?.token) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function SocialIcon({ type }) {
  if (type === "google") {
    return (
      <svg className="social-svg google-svg" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M21.35 12.27c0-.72-.06-1.41-.18-2.07H12v3.92h5.23a4.47 4.47 0 0 1-1.94 2.93v2.44h3.14c1.84-1.69 2.92-4.18 2.92-7.22Z" />
        <path fill="#34A853" d="M12 21.75c2.63 0 4.84-.87 6.45-2.36l-3.14-2.44c-.87.58-1.98.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.3v2.52A9.74 9.74 0 0 0 12 21.75Z" />
        <path fill="#FBBC05" d="M6.54 13.84A5.85 5.85 0 0 1 6.23 12c0-.64.11-1.27.31-1.84V7.64H3.3A9.76 9.76 0 0 0 2.25 12c0 1.57.38 3.05 1.05 4.36l3.24-2.52Z" />
        <path fill="#EA4335" d="M12 6.13c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.83 3.22 14.63 2.25 12 2.25a9.74 9.74 0 0 0-8.7 5.39l3.24 2.52C7.31 7.85 9.46 6.13 12 6.13Z" />
      </svg>
    );
  }
  return (
    <svg className="social-svg facebook-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.86v-8.4H7.08V12h3.04V9.36c0-3 1.79-4.66 4.52-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.96.92-1.96 1.87V12h3.33l-.53 3.46h-2.8v8.4A12 12 0 0 0 24 12Z" />
    </svg>
  );
}

function SocialButtons({ onAuthenticate }) {
  return (
    <>
      <div className="social-divider"><span>OR CONTINUE WITH</span></div>
      <div className="social-buttons">
        <button type="button" className="social-button" onClick={onAuthenticate}><SocialIcon type="google" /> Google</button>
        <button type="button" className="social-button" onClick={onAuthenticate}><SocialIcon type="facebook" /> Facebook</button>
      </div>
    </>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (isAuthenticated()) return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password to continue.");
      return;
    }
    setError("");
    try {
      const result = await login(email.trim(), password);
      if (!result.token) throw new Error(result.message || "Login token was not returned.");
      localStorage.setItem(SESSION_KEY, JSON.stringify({ token: result.token, client: result.client }));
      navigate("/dashboard", { replace: true });
    } catch (requestError) { setError(requestError.message || "Unable to sign in."); }
  };
  const socialLogin = () => {
    setError("Social login is not available for this DivinePay account.");
  };

  return (
    <main className="login-page">
      <div className="login-layout">
        <aside className="login-info">
          <div className="login-info-mark">PG</div>
          <p className="eyebrow">PAYMENT INFRASTRUCTURE</p>
          <h1>Move money with confidence.</h1>
          <p className="login-info-copy">
            Payment Gateway gives your business a secure control center for everyday collections and payouts.
            Monitor activity, manage settlement destinations, and connect your payment workflows from one place.
          </p>
          <div className="login-info-points">
            <span>Secure payment operations</span>
            <span>Real-time account visibility</span>
            <span>Reliable merchant tooling</span>
          </div>
          <div className="login-info-footer">BUILT FOR MODERN MERCHANTS</div>
        </aside>

        <section className="login-card">
        <div className="login-brand">
          <div className="brand-logo">PG</div>
          <div>
            <div className="brand-name">Payment<span>Gateway</span></div>
            <div className="brand-sub">MERCHANT PANEL</div>
          </div>
        </div>

        <div className="login-heading">
          <div className="login-icon"><LockKeyhole size={22} /></div>
          <p className="eyebrow">SECURE ACCESS</p>
          <h1>Welcome back</h1>
          <p>Sign in to manage your payment terminal.</p>
        </div>

        <form onSubmit={submit} className="login-form">
          <label className="login-label" htmlFor="login-email">EMAIL ADDRESS</label>
          <div className="login-input">
            <Mail size={17} />
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" autoComplete="email" />
          </div>

          <label className="login-label" htmlFor="login-password">PASSWORD</label>
          <div className="login-input">
            <LockKeyhole size={17} />
            <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" />
          </div>

          {error && <p className="login-error">{error}</p>}
          <button className="login-submit" type="submit">SIGN IN <ArrowRight size={17} /></button>
        </form>
        <SocialButtons onAuthenticate={socialLogin} />

        <div className="login-footer"><ShieldCheck size={14} /> Encrypted terminal access</div>
        <p className="auth-switch">New to Payment Gateway? <Link to="/register">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");

  if (isAuthenticated()) return <Navigate to="/dashboard" replace />;

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirm) {
      setError("Complete all fields to create your account.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    localStorage.setItem(SESSION_KEY, "authenticated");
    navigate("/dashboard", { replace: true });
  };
  const socialRegister = () => {
    setError("Account registration is managed by the payment provider.");
  };

  return (
    <main className="login-page">
      <div className="login-layout register-layout">
        <aside className="login-info">
          <div className="login-info-mark">PG</div>
          <p className="eyebrow">MERCHANT ONBOARDING</p>
          <h1>Start building better payment flows.</h1>
          <p className="login-info-copy">Create your merchant account to manage collections, payouts and settlements from one secure workspace.</p>
          <div className="login-info-points"><span>One secure workspace</span><span>Clear payment visibility</span><span>Built for growing businesses</span></div>
        </aside>
        <section className="login-card">
          <div className="login-brand">
            <div className="brand-logo">PG</div>
            <div><div className="brand-name">Payment<span>Gateway</span></div><div className="brand-sub">MERCHANT PANEL</div></div>
          </div>
          <div className="login-heading"><div className="login-icon"><ShieldCheck size={22} /></div><p className="eyebrow">CREATE ACCOUNT</p><h1>Join your gateway</h1><p>Set up your merchant access in a few steps.</p></div>
          <form onSubmit={submit} className="login-form">
            <label className="login-label" htmlFor="register-name">BUSINESS NAME</label>
            <div className="login-input"><input id="register-name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Enter your business name" /></div>
            <label className="login-label" htmlFor="register-email">EMAIL ADDRESS</label>
            <div className="login-input"><Mail size={17} /><input id="register-email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="Enter your email" /></div>
            <label className="login-label" htmlFor="register-password">PASSWORD</label>
            <div className="login-input"><LockKeyhole size={17} /><input id="register-password" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Create a password" /></div>
            <label className="login-label" htmlFor="register-confirm">CONFIRM PASSWORD</label>
            <div className="login-input"><LockKeyhole size={17} /><input id="register-confirm" type="password" value={form.confirm} onChange={(e) => update("confirm", e.target.value)} placeholder="Confirm your password" /></div>
            {error && <p className="login-error">{error}</p>}
            <button className="login-submit" type="submit">CREATE ACCOUNT <ArrowRight size={17} /></button>
          </form>
          <SocialButtons onAuthenticate={socialRegister} />
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </section>
      </div>
    </main>
  );
}
