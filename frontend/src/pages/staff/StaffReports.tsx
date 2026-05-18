import { useState } from "react";
import { dashboardApi } from "../../api/api";

export default function StaffReports() {
  const [topSpenders, setTopSpenders] = useState<{ customerId: number; customerName: string; totalSpent: number; orderCount: number }[]>([]);
  const [pendingCredits, setPendingCredits] = useState<{ id: number; orderDate: string; customerName: string; email: string; phone?: string; amount: number }[]>([]);
  const [loadingSpenders, setLoadingSpenders] = useState(false);
  const [loadingCredits, setLoadingCredits] = useState(false);

  const loadSpenders = async () => {
    setLoadingSpenders(true);
    await dashboardApi.topSpenders().then((d) => setTopSpenders(d as typeof topSpenders));
    setLoadingSpenders(false);
  };

  const loadCredits = async () => {
    setLoadingCredits(true);
    await dashboardApi.pendingCredits().then((d) => setPendingCredits(d as typeof pendingCredits));
    setLoadingCredits(false);
  };

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Customer Reports</h1>
          <p className="cp-page-sub">Top spenders and overdue credit tracking</p>
        </div>
      </div>

      {/* Top Spenders */}
      <div className="cp-form-card" style={{ marginBottom: 16 }}>
        <div className="cp-form-header">
          <h2>Top Spenders</h2>
          <button className="btn btn-secondary btn-sm" onClick={loadSpenders} disabled={loadingSpenders}>
            {loadingSpenders ? "Loading…" : "Load"}
          </button>
        </div>
        <div style={{ padding: "0 20px 16px" }}>
          {topSpenders.length === 0 ? (
            <p className="empty-msg" style={{ padding: "20px 0" }}>Click Load to view top customers.</p>
          ) : (
            <table className="data-table" style={{ marginTop: 12 }}>
              <thead>
                <tr><th>Rank</th><th>Customer</th><th>Total Spent</th><th>Orders</th></tr>
              </thead>
              <tbody>
                {topSpenders.map((c, i) => (
                  <tr key={c.customerId}>
                    <td>
                      <span style={{ fontWeight: 700, color: i === 0 ? "#f59e0b" : i === 1 ? "#6b7280" : i === 2 ? "#92400e" : "var(--text)" }}>
                        #{i + 1}
                      </span>
                    </td>
                    <td><strong>{c.customerName}</strong></td>
                    <td>£{c.totalSpent.toFixed(2)}</td>
                    <td>{c.orderCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Pending Credits */}
      <div className="cp-form-card">
        <div className="cp-form-header">
          <h2>Pending Credits (Overdue &gt; 30 days)</h2>
          <button className="btn btn-secondary btn-sm" onClick={loadCredits} disabled={loadingCredits}>
            {loadingCredits ? "Loading…" : "Load"}
          </button>
        </div>
        <div style={{ padding: "0 20px 16px" }}>
          {pendingCredits.length === 0 ? (
            <p className="empty-msg" style={{ padding: "20px 0" }}>Click Load to check overdue credits.</p>
          ) : (
            <table className="data-table" style={{ marginTop: 12 }}>
              <thead>
                <tr><th>Order #</th><th>Date</th><th>Customer</th><th>Email</th><th>Phone</th><th>Amount</th></tr>
              </thead>
              <tbody>
                {pendingCredits.map((c) => (
                  <tr key={c.id}>
                    <td><strong>#{c.id}</strong></td>
                    <td>{new Date(c.orderDate).toLocaleDateString()}</td>
                    <td>{c.customerName}</td>
                    <td>{c.email}</td>
                    <td>{c.phone || "—"}</td>
                    <td className="text-danger">£{c.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
