import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api/api";
import type { LoginResponse } from "../types";

type Step = "form" | "otp";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", address: "", password: "",
  });
  const [otp, setOtp] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  // Step 1 — send OTP
  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await authApi.sendOtp({ email: form.email, name: `${form.firstName} ${form.lastName}`, purpose: "register" });
      setInfo(`OTP sent to ${form.email}`);
      setStep("otp");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — verify OTP then register
  const handleVerifyAndRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      // Verify OTP
      await authApi.verifyOtp({ email: form.email, code: otp, purpose: "register" });
      // Register
      const res = (await authApi.register({ ...form, otp })) as LoginResponse;
      login(res);
      navigate("/app");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box login-box--wide">

        {/* ← Back to home */}
        <Link
          to="/"
          style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            fontSize: 13, color: "var(--muted)", textDecoration: "none",
            marginBottom: 16,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back to home
        </Link>

        <div className="login-header">
          <img src="/logo.png" alt="Sangrila Garage" className="login-logo" />
          <h1>Create Account</h1>
          <p>Register as a customer</p>
        </div>

        {/* Step indicator */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20, justifyContent: "center" }}>
          {["Details", "Verify Email"].map((label, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 26, height: 26, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: (step === "form" ? i === 0 : i === 1) ? "#2563eb" : i < (step === "otp" ? 1 : 0) ? "#16a34a" : "#e5e7eb",
                color: (step === "form" ? i === 0 : i === 1) || i < 1 ? "#fff" : "#6b7280",
                fontSize: 12, fontWeight: 700
              }}>{i + 1}</div>
              <span style={{ fontSize: 13, color: "#6b7280" }}>{label}</span>
              {i < 1 && <span style={{ color: "#d1d5db" }}>&rarr;</span>}
            </div>
          ))}
        </div>

        {step === "form" && (
          <form onSubmit={handleSendOtp}>
            <div className="form-row">
              <div className="form-group">
                <label>First name</label>
                <input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Last name</label>
                <input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label>Email address</label>
              <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input value={form.address} onChange={(e) => set("address", e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="pw-wrap">
                <input
                  type={showPw ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  required minLength={6} placeholder="Min. 6 characters"
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                  {showPw ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? "Sending OTP..." : "Continue ->"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyAndRegister}>
            {info && <p style={{ color: "#16a34a", textAlign: "center", marginBottom: 12 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "middle", marginRight: 4 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              {info}
            </p>}
            <div className="form-group">
              <label>Enter the 6-digit OTP sent to <strong>{form.email}</strong></label>
              <input
                type="text" maxLength={6} value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000" required
                style={{ fontSize: 24, letterSpacing: 8, textAlign: "center" }}
                autoFocus
              />
            </div>
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn-login" disabled={loading || otp.length < 6}>
              {loading ? "Verifying..." : "Verify & Create Account"}
            </button>
            <button type="button" className="btn-login"
              style={{ background: "transparent", color: "#2563eb", border: "1px solid #2563eb", marginTop: 8 }}
              onClick={() => { setStep("form"); setError(""); setOtp(""); }}
            >&larr; Back</button>
          </form>
        )}

        <p className="login-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);
