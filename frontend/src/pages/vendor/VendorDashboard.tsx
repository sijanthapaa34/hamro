import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { vendorPortalApi } from "../../api/api";

interface Summary {
  totalProducts: number;
  totalInvoices: number;
  totalValue: number;
  lowStock: number;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  stockQty: number;
  category: string;
}

interface PurchaseInvoice {
  id: number;
  invoiceDate: string;
  totalAmount: number;
  notes?: string;
  items: { name: string; quantity: number; unitCost: number; subtotal: number }[];
}

export default function VendorDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
  const [tab, setTab] = useState<"products" | "invoices">("products");

  useEffect(() => {
    if (!user) return;
    vendorPortalApi.getSummary(user.id).then((d) => setSummary(d as Summary));
    vendorPortalApi.getProducts(user.id).then((d) => setProducts(d as Product[]));
    vendorPortalApi.getPurchaseInvoices(user.id).then((d) => setInvoices(d as PurchaseInvoice[]));
  }, [user]);

  if (!summary) return <p className="loading">Loading...</p>;

  return (
    <div className="container">
      <div className="section-header"><h2>Vendor Portal</h2></div>

      {/* Summary cards */}
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <p className="dashboard-value">{summary.totalProducts}</p>
          <p className="dashboard-label">Products</p>
        </div>
        <div className="dashboard-card">
          <p className="dashboard-value">{summary.totalInvoices}</p>
          <p className="dashboard-label">Purchase Orders</p>
        </div>
        <div className="dashboard-card">
          <p className="dashboard-value">£{summary.totalValue.toFixed(2)}</p>
          <p className="dashboard-label">Total Value</p>
        </div>
        <div className="dashboard-card">
          <p className="dashboard-value">{summary.lowStock}</p>
          <p className="dashboard-label">Low Stock Items</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginTop: 24, marginBottom: 16, borderBottom: "2px solid var(--border)" }}>
        {(["products", "invoices"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "8px 18px", border: "none", background: "none", cursor: "pointer",
              fontWeight: tab === t ? 700 : 400,
              borderBottom: tab === t ? "2px solid var(--primary)" : "2px solid transparent",
              color: tab === t ? "var(--primary)" : "var(--text)",
              textTransform: "capitalize",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Products tab */}
      {tab === "products" && (
        <table className="data-table">
          <thead>
            <tr><th>SKU</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className={p.stockQty < 5 ? "row-warning" : ""}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>£{p.price.toFixed(2)}</td>
                <td>{p.stockQty}</td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={5} className="empty-msg">No products yet.</td></tr>
            )}
          </tbody>
        </table>
      )}

      {/* Invoices tab */}
      {tab === "invoices" && (
        <div>
          {invoices.length === 0 ? (
            <p className="empty-msg">No purchase orders yet.</p>
          ) : (
            invoices.map((inv) => (
              <div key={inv.id} className="form-card" style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <h3>Invoice #{inv.id}</h3>
                  <span>{new Date(inv.invoiceDate).toLocaleDateString()}</span>
                </div>
                <table className="data-table">
                  <thead><tr><th>Product</th><th>Qty</th><th>Unit Cost</th><th>Subtotal</th></tr></thead>
                  <tbody>
                    {inv.items.map((item, i) => (
                      <tr key={i}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>£{item.unitCost.toFixed(2)}</td>
                        <td>£{item.subtotal.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr><td colSpan={3}><strong>Total</strong></td><td><strong>£{inv.totalAmount.toFixed(2)}</strong></td></tr>
                  </tfoot>
                </table>
                {inv.notes && <p style={{ marginTop: 8, fontSize: "0.85rem", color: "var(--muted)" }}>{inv.notes}</p>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
