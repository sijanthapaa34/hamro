import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { saleInvoiceApi, paymentApi } from "../../api/api";
import type { SaleInvoice } from "./MyInvoices";

const STATUS_CLASS: Record<string, string> = {
  Paid: "badge-completed",
  Pending: "badge-pending",
  Credit: "badge-credit",
  Partial: "badge-partial",
};

export default function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<SaleInvoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    saleInvoiceApi.getById(Number(id))
      .then((d) => setInvoice(d as SaleInvoice))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">Loading…</div>;
  if (!invoice) return <div className="loading">Invoice not found.</div>;

  const d = new Date(invoice.invoiceDate);

  return (
    <div className="vd-page">
      <div className="vd-topbar">
        <button className="vd-back-btn" onClick={() => navigate("/my-invoices")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          My Invoices
        </button>
        <div className="vd-topbar-actions">
          <button className="btn btn-edit btn-sm" onClick={() => window.print()}>Print</button>
        </div>
      </div>

      {/* Hero */}
      <div className="od-hero">
        <div className="od-hero-info">
          <div className="od-hero-top">
            <div>
              <h1 className="od-order-num">{invoice.invoiceNumber}</h1>
              <p className="od-order-date">{d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
            </div>
            <span className={`badge ${STATUS_CLASS[invoice.paymentStatus] ?? ""}`} style={{ fontSize: ".82rem", padding: "4px 12px" }}>
              {invoice.paymentStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="od-body">
        {/* Line items */}
        <div className="vd-specs-card">
          <h2 className="vd-card-title">Line Items</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th style={{ textAlign: "center" }}>Qty</th>
                <th style={{ textAlign: "right" }}>Unit Price</th>
                <th style={{ textAlign: "right" }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lineItems.map((li, i) => (
                <tr key={i}>
                  <td>{li.productName}</td>
                  <td style={{ textAlign: "center" }}>{li.quantity}</td>
                  <td style={{ textAlign: "right" }}>£{li.unitPrice.toFixed(2)}</td>
                  <td style={{ textAlign: "right" }}>£{li.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} style={{ textAlign: "right", fontWeight: 700 }}>Total</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>£{invoice.totalAmount.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>

          {invoice.creditAmount > 0 && (
            <div className="od-credit-notice">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Credit owed: £{invoice.creditAmount.toFixed(2)}
              {invoice.creditDueDate && <> — Due {new Date(invoice.creditDueDate).toLocaleDateString()}</>}
            </div>
          )}

          {invoice.paymentStatus !== "Paid" && (
            <div style={{ marginTop: 16 }}>
              <EsewaPayButton invoiceId={invoice.id} amount={invoice.totalAmount} />
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="vd-specs-card">
          <h2 className="vd-card-title">Invoice Summary</h2>
          <div className="vd-spec-section">
            <div className="vd-detail-row"><span className="vd-detail-label">Invoice #</span><span className="vd-detail-value">{invoice.invoiceNumber}</span></div>
            <div className="vd-detail-row"><span className="vd-detail-label">Date</span><span className="vd-detail-value">{d.toLocaleDateString()}</span></div>
            <div className="vd-detail-row"><span className="vd-detail-label">Status</span><span className="vd-detail-value"><span className={`badge ${STATUS_CLASS[invoice.paymentStatus] ?? ""}`}>{invoice.paymentStatus}</span></span></div>
            <div className="vd-detail-row"><span className="vd-detail-label">Total</span><span className="vd-detail-value" style={{ fontWeight: 700 }}>£{invoice.totalAmount.toFixed(2)}</span></div>
          </div>
          <div className="vd-spec-section">
            <h3 className="vd-spec-section-title">Loyalty Points</h3>
            <div className="vd-detail-row"><span className="vd-detail-label">Earned</span><span className="vd-detail-value" style={{ color: "#16a34a", fontWeight: 600 }}>+{invoice.loyaltyPointsEarned} pts</span></div>
            {invoice.loyaltyPointsUsed > 0 && (
              <div className="vd-detail-row"><span className="vd-detail-label">Used</span><span className="vd-detail-value">−{invoice.loyaltyPointsUsed} pts</span></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EsewaPayButton({ invoiceId, amount }: { invoiceId: number; amount: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [payload, setPayload] = useState<Record<string, string> | null>(null);

  const handlePay = async () => {
    const res = await paymentApi.initiateEsewa({
      invoiceId, amount, taxAmount: 0, serviceCharge: 0, deliveryCharge: 0,
    }) as Record<string, string | number>;
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(res)) {
      if (k !== "paymentUrl") fields[k] = String(v);
    }
    setPayload(fields);
    setTimeout(() => formRef.current?.submit(), 50);
  };

  return (
    <>
      <button
        className="btn btn-sm"
        style={{ background: "#60bb46", color: "#fff", border: "none", cursor: "pointer", borderRadius: 6, padding: "7px 16px", fontWeight: 600 }}
        onClick={handlePay}
      >
        <img src="https://esewa.com.np/common/images/esewa_logo.png" alt="eSewa" style={{ height: 16, verticalAlign: "middle", marginRight: 6 }} />
        Pay with eSewa
      </button>
      {payload && (
        <form ref={formRef} method="POST" action="https://rc-epay.esewa.com.np/api/epay/main/v2/form" style={{ display: "none" }}>
          {Object.entries(payload).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        </form>
      )}
    </>
  );
}
