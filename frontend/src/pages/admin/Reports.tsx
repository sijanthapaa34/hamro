import { useState } from "react";
import { dashboardApi } from "../../api/api";
import type { FinancialReport } from "../../types";

export default function Reports() {
  const [period, setPeriod] = useState("daily");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [lowStock, setLowStock] = useState<{ id: number; name: string; sku: string; stockQty: number; price: number }[]>([]);
  const [topSpenders, setTopSpenders] = useState<{ customerId: number; customerName: string; totalSpent: number; orderCount: number }[]>([]);
  const [pendingCredits, setPendingCredits] = useState<{ id: number; orderDate: string; customerName: string; email: string; amount: number }[]>([]);

  const loadFinancial = async () => {
    const r = (await dashboardApi.financialReport(period, date)) as FinancialReport;
    setReport(r);
  };

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Reports</h1>
          <p className="cp-page-sub">Financial summaries, stock alerts, and customer insights</p>
        </div>
      </div>

      {/* Financial Report */}
      <div className="cp-form-card" style={{ marginBottom: 16 }}>
        <div className="cp-form-header">
          <h2>Financial Report</h2>
        </div>
        <div style={{ padding: "16px 20px" }}>
          <div className="form-row" style={{ alignItems: "flex-end" }}>
            <div className="form-group">
              <label>Period</label>
              <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                <option value="daily">Daily</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="form-group" style={{ flex: "0 0 auto" }}>
              <button className="btn btn-primary" onClick={loadFinancial}>Generate</button>
            </div>
          </div>
          {report && (
            <div className="dashboard-grid" style={{ marginTop: 16 }}>
              <div className="dashboard-card"><p className="dashboard-value">£{report.totalSales.toFixed(2)}</p><p className="dashboard-label">Total Sales</p></div>
              <div className="dashboard-card"><p className="dashboard-value">{report.totalOrders}</p><p className="dashboard-label">Orders</p></div>
              <div className="dashboard-card"><p className="dashboard-value">£{report.totalPurchases.toFixed(2)}</p><p className="dashboard-label">Purchases</p></div>
              <div className="dashboard-card"><p className="dashboard-value" style={{ color: report.profit >= 0 ? "var(--ok-tx)" : "var(--danger)" }}>£{report.profit.toFixed(2)}</p><p className="dashboard-label">Profit</p></div>
            </div>
          )}
        </div>
      </div>

      {/* Low Stock */}
      <div className="cp-form-card" style={{ marginBottom: 16 }}>
        <div className="cp-form-header">
          <h2>Low Stock Alert</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => dashboardApi.lowStock().then((d) => setLowStock(d as typeof lowStock))}>Load</button>
        </div>
        <div style={{ padding: "0 20px 16px" }}>
          {lowStock.length === 0
            ? <p className="empty-msg" style={{ padding: "20px 0" }}>Click Load to check stock levels.</p>
            : (
              <table className="data-table" style={{ marginTop: 12 }}>
                <thead><tr><th>Name</th><th>SKU</th><th>Stock</th><th>Price</th></tr></thead>
                <tbody>
                  {lowStock.map((p) => (
                    <tr key={p.id} className="row-warning">
                      <td>{p.name}</td><td>{p.sku}</td>
                      <td className="text-danger">{p.stockQty} units</td>
                      <td>£{p.price.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      </div>

      {/* Top Spenders */}
      <div className="cp-form-card" style={{ marginBottom: 16 }}>
        <div className="cp-form-header">
          <h2>Top Spenders</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => dashboardApi.topSpenders().then((d) => setTopSpenders(d as typeof topSpenders))}>Load</button>
        </div>
        <div style={{ padding: "0 20px 16px" }}>
          {topSpenders.length === 0
            ? <p className="empty-msg" style={{ padding: "20px 0" }}>Click Load to view top customers.</p>
            : (
              <table className="data-table" style={{ marginTop: 12 }}>
                <thead><tr><th>Rank</th><th>Customer</th><th>Total Spent</th><th>Orders</th></tr></thead>
                <tbody>
                  {topSpenders.map((c, i) => (
                    <tr key={c.customerId}>
                      <td><strong>#{i + 1}</strong></td>
                      <td>{c.customerName}</td>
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
          <button className="btn btn-secondary btn-sm" onClick={() => dashboardApi.pendingCredits().then((d) => setPendingCredits(d as typeof pendingCredits))}>Load</button>
        </div>
        <div style={{ padding: "0 20px 16px" }}>
          {pendingCredits.length === 0
            ? <p className="empty-msg" style={{ padding: "20px 0" }}>Click Load to check overdue credits.</p>
            : (
              <table className="data-table" style={{ marginTop: 12 }}>
                <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Email</th><th>Amount</th></tr></thead>
                <tbody>
                  {pendingCredits.map((c) => (
                    <tr key={c.id}>
                      <td>#{c.id}</td>
                      <td>{new Date(c.orderDate).toLocaleDateString()}</td>
                      <td>{c.customerName}</td>
                      <td>{c.email}</td>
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
