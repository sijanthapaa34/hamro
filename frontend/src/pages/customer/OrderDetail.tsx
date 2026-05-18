import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { customerApi } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import type { OrderHistory } from "./MyOrders";

const STATUS_CLASS: Record<string, string> = {
  Pending: "badge-pending",
  Processing: "badge-confirmed",
  Completed: "badge-completed",
  Cancelled: "badge-cancelled",
};

const STATUS_STEPS = ["Pending", "Processing", "Completed"];

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderHistory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      customerApi.getOrders(user.id).then((d) => {
        const orders = d as OrderHistory[];
        const found = orders.find((o) => o.id === Number(id));
        setOrder(found ?? null);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) return <div className="loading">Loading…</div>;
  if (!order) return <div className="loading">Order not found.</div>;

  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="vd-page">
      <div className="vd-topbar">
        <button className="vd-back-btn" onClick={() => navigate("/my-orders")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          Purchase History
        </button>
      </div>

      {/* Hero */}
      <div className="od-hero">
        <div className="od-hero-info">
          <div className="od-hero-top">
            <div>
              <h1 className="od-order-num">Order #{order.id}</h1>
              <p className="od-order-date">{new Date(order.orderDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
            </div>
            <span className={`badge ${STATUS_CLASS[order.status] ?? ""}`} style={{ fontSize: ".82rem", padding: "4px 12px" }}>{order.status}</span>
          </div>

          {/* Progress bar — only for non-cancelled */}
          {order.status !== "Cancelled" && (
            <div className="od-progress">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className={`od-step${i <= stepIndex ? " od-step--done" : ""}`}>
                  <div className="od-step-dot" />
                  {i < STATUS_STEPS.length - 1 && <div className="od-step-line" />}
                  <span className="od-step-label">{step}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="od-body">
        {/* Items */}
        <div className="vd-specs-card">
          <h2 className="vd-card-title">Order Items</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Part / Product</th>
                <th style={{ textAlign: "center" }}>Qty</th>
                <th style={{ textAlign: "right" }}>Unit Price</th>
                <th style={{ textAlign: "right" }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td>{item.productName}</td>
                  <td style={{ textAlign: "center" }}>{item.quantity}</td>
                  <td style={{ textAlign: "right" }}>£{item.unitPrice.toFixed(2)}</td>
                  <td style={{ textAlign: "right" }}>£{(item.quantity * item.unitPrice).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} style={{ textAlign: "right", fontWeight: 700 }}>Total</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>£{order.total.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Summary card */}
        <div className="vd-specs-card">
          <h2 className="vd-card-title">Summary</h2>
          <div className="vd-spec-section">
            <div className="vd-detail-row"><span className="vd-detail-label">Order ID</span><span className="vd-detail-value">#{order.id}</span></div>
            <div className="vd-detail-row"><span className="vd-detail-label">Date</span><span className="vd-detail-value">{new Date(order.orderDate).toLocaleDateString()}</span></div>
            <div className="vd-detail-row"><span className="vd-detail-label">Status</span><span className="vd-detail-value"><span className={`badge ${STATUS_CLASS[order.status] ?? ""}`}>{order.status}</span></span></div>
            <div className="vd-detail-row"><span className="vd-detail-label">Items</span><span className="vd-detail-value">{order.items.length}</span></div>
            <div className="vd-detail-row"><span className="vd-detail-label">Total</span><span className="vd-detail-value" style={{ fontWeight: 700 }}>£{order.total.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
