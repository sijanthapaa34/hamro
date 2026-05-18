import { useSearchParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { paymentApi } from "../api/api";

export function PaymentSuccess() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"verifying" | "success" | "failed">("verifying");
  const data = params.get("data");

  useEffect(() => {
    if (!data) { setStatus("failed"); return; }
    paymentApi.verifyEsewa(data)
      .then(() => setStatus("success"))
      .catch(() => setStatus("failed"));
  }, [data]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: 16 }}>
      {status === "verifying" && <p>Verifying payment...</p>}
      {status === "success" && (
        <>
          <div style={{ color: "#16a34a" }}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <h2 style={{ color: "#16a34a" }}>Payment Successful!</h2>
          <p style={{ color: "#6b7280" }}>Your eSewa payment has been verified.</p>
          <Link to="/my-invoices" className="btn btn-primary">View Invoices</Link>
        </>
      )}
      {status === "failed" && (
        <>
          <div style={{ color: "#dc2626" }}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          </div>
          <h2 style={{ color: "#dc2626" }}>Verification Failed</h2>
          <p style={{ color: "#6b7280" }}>We could not verify your payment. Please contact support.</p>
          <Link to="/my-invoices" className="btn btn-secondary">Back to Invoices</Link>
        </>
      )}
    </div>
  );
}

export function PaymentFailure() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: 16 }}>
      <div style={{ color: "#dc2626" }}>
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
      </div>
      <h2 style={{ color: "#dc2626" }}>Payment Failed</h2>
      <p style={{ color: "#6b7280" }}>Your eSewa payment was not completed.</p>
      <Link to="/my-invoices" className="btn btn-secondary">Back to Invoices</Link>
    </div>
  );
}
