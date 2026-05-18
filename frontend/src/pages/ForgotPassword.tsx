import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/api";

type Step = "email" | "otp" | "reset" | "done";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await authApi.sendOtp({ email, purpose: "forgot-password" });
      setStep("otp");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Email not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await authApi.verifyOtp({ email, code: otp, purpose: "forgot-password" });
      setStep("reset");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await authApi.resetPassword({ email, otp, newPassword });
      setStep("done");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Email", "Verify OTP", "New Password"];
  const stepIdx = step === "email" ? 0 : step === "otp" ? 1 : 2;

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-header">
          <img src="/logo.png" alt="Sangrila Garage" className="login-logo" />
          <h1>Forgot Password</h1>
          <p>Reset your account password</p>
        </div>

        {step !== "done" && (
          <div style={{ display: "flex", gap: 6, marginBottom: 24, justifyContent: "center" }}>
            {steps.map((label, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  background: i < stepIdx ? "#16a34a" : i === stepIdx ? "#2563eb" : "#e5e7eb",
                  color: i <= stepIdx ? "#fff" : "#6b7280", fontSize: 11, fontWeight: 700
                }}>{i < stepIdx ? "v" : i + 1}</div>
                <span style={{ fontSize: 12, color: i === stepIdx ? "#2563eb" : "#9ca3af" }}>{label}</span>
                {i < 2 && <span style={{ color: "#d1d5db", fontSize: 12 }}>&rarr;</span>}
              </div>
            ))}
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label>Email address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="Enter your registered email" required autoFocus />
            </div>
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp}>
            <p style={{ textAlign: "center", color: "#6b7280", marginBottom: 16 }}>
              OTP sent to <strong>{email}</strong>
            </p>
            <div className="form-group">
              <label>Enter 6-digit OTP</label>
              <input
                type="text" maxLength={6} value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000" required autoFocus
                style={{ fontSize: 24, letterSpacing: 8, textAlign: "center" }}
              />
            </div>
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn-login" disabled={loading || otp.length < 6}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
            <button type="button" className="btn-login"
              style={{ background: "transparent", color: "#2563eb", border: "1px solid #2563eb", marginTop: 8 }}
              onClick={() => { setStep("email"); setError(""); setOtp(""); }}>
              &larr; Back
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset}>
            <div className="form-group">
              <label>New Password</label>
              <div className="pw-wrap">
                <input
                  type={showPw ? "text" : "password"}
                  value={newPassword} onChange={e => setNewPassword(e.target.value)}
                  required minLength={6} placeholder="Min. 6 characters" autoFocus
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                  {showPw
                    ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        {step === "done" && (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <div style={{ fontSize: 56, color: "#16a34a" }}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
            <h3 style={{ color: "#16a34a", marginTop: 12 }}>Password Reset!</h3>
            <p style={{ color: "#6b7280" }}>Your password has been updated successfully.</p>
            <button className="btn-login" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>
              Go to Login
            </button>
          </div>
        )}

        {step !== "done" && (
          <p className="login-footer">
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
        )}
      </div>
    </div>
  );
}
