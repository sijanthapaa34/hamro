import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { saleInvoiceApi, loyaltyApi } from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export interface SaleInvoice {
  id: number;
  invoiceNumber: string;
  invoiceDate: string;
  totalAmount: number;
  paymentStatus: string;
  creditAmount: number;
  creditDueDate?: string;
  loyaltyPointsEarned: number;
  loyaltyPointsUsed: number;
  lineItems: { productName: string; quantity: number; unitPrice: number; subtotal: number }[];
}

export interface LoyaltyAccount {
  totalPoints: number;
  availablePoints: number;
  tier: string;
  discountPercent: number;
}

const STATUS_CLASS: Record<string, string> = {
  Paid: "badge-completed",
  Pending: "badge-pending",
  Credit: "badge-credit",
  Partial: "badge-partial",
};

const TIER_COLOR: Record<string, string> = {
  Gold: "#f59e0b", Silver: "#6b7280", Bronze: "#92400e",
};

export default function MyInvoices() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<SaleInvoice[]>([]);
  const [loyalty, setLoyalty] = useState<LoyaltyAccount | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    Promise.all([
      saleInvoiceApi.byCustomer(user.id),
      loyaltyApi.byCustomer(user.id),
    ]).then(([inv, loy]) => {
      setInvoices(inv as SaleInvoice[]);
      setLoyalty(loy as LoyaltyAccount);
      setLoading(false);
    });
  }, [user]);

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">My Invoices</h1>
          <p className="cp-page-sub">{invoices.length} invoice{invoices.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {/* Loyalty banner */}
      {loyalty && (
        <div className="cp-loyalty-banner">
          <div className="cp-loyalty-tier" style={{ color: TIER_COLOR[loyalty.tier] ?? "#6b7280" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <span>{loyalty.tier}</span>
          </div>
          <div className="cp-loyalty-stat">
            <span className="cp-loyalty-val">{loyalty.availablePoints}</span>
            <span className="cp-loyalty-label">Available pts</span>
          </div>
          <div className="cp-loyalty-stat">
            <span className="cp-loyalty-val">{loyalty.totalPoints}</span>
            <span className="cp-loyalty-label">Total earned</span>
          </div>
          {loyalty.discountPercent > 0 && (
            <div className="cp-loyalty-stat">
              <span className="cp-loyalty-val" style={{ color: "#16a34a" }}>{loyalty.discountPercent}%</span>
              <span className="cp-loyalty-label">Tier discount</span>
            </div>
          )}
        </div>
      )}

      {invoices.length === 0 ? (
        <div className="cp-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <p>No invoices yet.</p>
        </div>
      ) : (
        <div className="cp-list">
          {invoices.map((inv) => {
            const d = new Date(inv.invoiceDate);
            return (
              <div
                key={inv.id}
                className="cp-row cp-row--clickable"
                onClick={() => navigate(`/my-invoices/${inv.id}`)}
              >
                <div className="cp-row-left">
                  <div className="cp-row-date">
                    <span className="cp-row-day">{d.getDate()}</span>
                    <span className="cp-row-month">{d.toLocaleString("default", { month: "short" })}</span>
                  </div>
                </div>
                <div className="cp-row-body">
                  <div className="cp-row-top">
                    <div>
                      <span className="cp-row-title">{inv.invoiceNumber}</span>
                      <span className="cp-row-time">{d.getFullYear()}</span>
                    </div>
                    <div className="cp-row-actions">
                      <span className={`badge ${STATUS_CLASS[inv.paymentStatus] ?? ""}`}>{inv.paymentStatus}</span>
                      <span className="cp-order-total">£{inv.totalAmount.toFixed(2)}</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity=".4"><polyline points="9 18 15 12 9 6"/></svg>
                    </div>
                  </div>
                  <p className="cp-row-meta">
                    {inv.lineItems.length} item{inv.lineItems.length !== 1 ? "s" : ""}
                    {inv.loyaltyPointsEarned > 0 && <> · +{inv.loyaltyPointsEarned} pts</>}
                    {inv.creditAmount > 0 && <> · Credit: £{inv.creditAmount.toFixed(2)}</>}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
