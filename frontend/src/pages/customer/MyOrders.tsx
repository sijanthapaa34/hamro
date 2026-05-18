import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { customerApi } from "../../api/api";
import { useAuth } from "../../context/AuthContext";

interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderHistory {
  id: number;
  orderDate: string;
  status: string;
  items: OrderItem[];
  total: number;
}

const STATUS_CLASS: Record<string, string> = {
  Pending: "badge-pending",
  Processing: "badge-confirmed",
  Completed: "badge-completed",
  Cancelled: "badge-cancelled",
};

export default function MyOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      customerApi.getOrders(user.id)
        .then((d) => setOrders(d as OrderHistory[]))
        .finally(() => setLoading(false));
    }
  }, []);

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Purchase History</h1>
          <p className="cp-page-sub">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="cp-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".2">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <p>No orders yet.</p>
        </div>
      ) : (
        <div className="cp-list">
          {orders.map((o) => {
            const d = new Date(o.orderDate);
            return (
              <div
                key={o.id}
                className="cp-row cp-row--clickable"
                onClick={() => navigate(`/my-orders/${o.id}`)}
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
                      <span className="cp-row-title">Order #{o.id}</span>
                      <span className="cp-row-time">{d.getFullYear()}</span>
                    </div>
                    <div className="cp-row-actions">
                      <span className={`badge ${STATUS_CLASS[o.status] ?? ""}`}>{o.status}</span>
                      <span className="cp-order-total">£{o.total.toFixed(2)}</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity=".4"><polyline points="9 18 15 12 9 6"/></svg>
                    </div>
                  </div>
                  <p className="cp-row-meta">{o.items.length} item{o.items.length !== 1 ? "s" : ""}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
