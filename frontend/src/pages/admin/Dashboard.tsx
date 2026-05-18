import { useState, useEffect } from "react";
import { dashboardApi } from "../../api/api";
import type { DashboardSummary, FinancialReport } from "../../types";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";

interface ActivityItem {
  type: "order" | "customer" | "appointment";
  id: number;
  description: string;
  detail: string;
  status: string;
  time: string;
}

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2"];

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [monthly, setMonthly] = useState<FinancialReport[]>([]);

  useEffect(() => {
    dashboardApi.summary().then((d) => setSummary(d as DashboardSummary));
    dashboardApi.recentActivity().then((d) => setActivity(d as ActivityItem[]));
  }, []);

  useEffect(() => {
    const promises = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      return dashboardApi.financialReport("monthly", d.toISOString().slice(0, 7));
    });
    Promise.all(promises).then((results) => setMonthly((results as FinancialReport[]).reverse()));
  }, []);

  if (!summary) return <p className="loading">Loading dashboard…</p>;

  const cards = [
    { label: "Products",   value: summary.totalProducts },
    { label: "Customers",  value: summary.totalCustomers },
    { label: "Orders",     value: summary.totalOrders },
    { label: "Revenue",    value: `£${summary.totalRevenue.toFixed(0)}` },
    { label: "Suppliers",  value: summary.totalSuppliers },
    { label: "Categories", value: summary.totalCategories },
    { label: "Staff",      value: summary.totalStaff },
    { label: "Low Stock",  value: summary.lowStockProducts },
  ];

  const pieData = [
    { name: "Products",  value: summary.totalProducts },
    { name: "Customers", value: summary.totalCustomers },
    { name: "Orders",    value: summary.totalOrders },
    { name: "Staff",     value: summary.totalStaff },
    { name: "Suppliers", value: summary.totalSuppliers },
  ];

  const chartData = monthly.map((r) => ({
    month: r.date ? new Date(r.date + "-01").toLocaleString("default", { month: "short" }) : r.period,
    Sales:     Number(r.totalSales?.toFixed(2) ?? 0),
    Purchases: Number(r.totalPurchases?.toFixed(2) ?? 0),
    Profit:    Number(r.profit?.toFixed(2) ?? 0),
  }));

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Dashboard</h1>
          <p className="cp-page-sub">System overview and financial summary</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="dashboard-grid" style={{ marginBottom: 24 }}>
        {cards.map((c) => (
          <div key={c.label} className="dashboard-card">
            <p className="dashboard-value">{c.value}</p>
            <p className="dashboard-label">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Charts — 3 across */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="chart-card">
          <h3 className="chart-title">Revenue vs Purchases (6 months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `£${Number(v ?? 0).toFixed(2)}`} />
              <Legend />
              <Bar dataKey="Sales"     fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Purchases" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Profit Trend (6 months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `£${Number(v ?? 0).toFixed(2)}`} />
              <Legend />
              <Line type="monotone" dataKey="Profit" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">System Overview</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="chart-card">
        <h3 className="chart-title">Recent Activity</h3>
        {activity.length === 0 ? (
          <p className="empty-msg">No recent activity.</p>
        ) : (
          <div className="activity-list">
            {activity.map((a, i) => (
              <div key={i} className="activity-item">
                <span className={`activity-type activity-type--${a.type}`}>{a.type}</span>
                <div className="activity-body">
                  <span className="activity-desc">{a.description}</span>
                  <span className="activity-detail">{a.detail}</span>
                </div>
                <div className="activity-right">
                  <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
                  <span className="activity-time">{timeAgo(a.time)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
