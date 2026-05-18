import { useState, useEffect, type FormEvent } from "react";
import { orderApi, customerApi, productApi } from "../../api/api";
import type { CustomerDto, ProductDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

interface OrderWithDetails {
  id: number;
  orderDate: string;
  status: string;
  notes?: string;
  customer: { id: number; firstName: string; lastName: string; email: string; phone?: string };
  orderItems: { productId: number; productName: string; quantity: number; unitPrice: number }[];
}

const emptyForm = {
  customerId: "",
  orderDate: new Date().toISOString().split("T")[0],
  status: "Paid",
  notes: "",
  items: [{ productId: "", quantity: "1", unitPrice: "" }],
};

export default function SalesOrders() {
  const [orders, setOrders]       = useState<OrderWithDetails[]>([]);
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [products, setProducts]   = useState<ProductDto[]>([]);
  const [showForm, setShowForm]   = useState(false);
  const [selected, setSelected]   = useState<OrderWithDetails | null>(null);
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [form, setForm]           = useState(emptyForm);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState("");

  const load = () => orderApi.withDetails().then((d) => setOrders(d as OrderWithDetails[]));

  useEffect(() => {
    load();
    customerApi.getAll().then((d) => setCustomers(d as CustomerDto[]));
    productApi.getAll().then((d) => setProducts(d as ProductDto[]));
  }, []);

  const addItem = () =>
    setForm((p) => ({ ...p, items: [...p.items, { productId: "", quantity: "1", unitPrice: "" }] }));

  const updateItem = (idx: number, k: string, v: string) => {
    setForm((p) => {
      const items = [...p.items];
      if (k === "productId") {
        const prod = products.find((pr) => pr.id === parseInt(v));
        items[idx] = { ...items[idx], productId: v, unitPrice: prod ? String(prod.price) : items[idx].unitPrice };
      } else {
        items[idx] = { ...items[idx], [k]: v };
      }
      return { ...p, items };
    });
  };

  const removeItem = (idx: number) =>
    setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }));

  const resetForm = () => { setForm(emptyForm); setShowForm(false); setError(""); };

  // live order total
  const formTotal = form.items.reduce((s, i) => {
    const qty = parseInt(i.quantity) || 0;
    const price = parseFloat(i.unitPrice) || 0;
    return s + qty * price;
  }, 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.items.some((i) => !i.productId)) { setError("Please select a part for every line."); return; }
    setSaving(true); setError("");
    try {
      await orderApi.create({
        customerId: parseInt(form.customerId),
        status: form.status,
        notes: form.notes || null,
        orderDate: new Date(form.orderDate).toISOString(),
        items: form.items.map((i) => ({
          productId: parseInt(i.productId),
          quantity: parseInt(i.quantity),
          unitPrice: parseFloat(i.unitPrice),
        })),
      });
      resetForm();
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create order.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this order? This cannot be undone.")) return;
    await orderApi.delete(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  const total = (items: { quantity: number; unitPrice: number }[]) =>
    items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchSearch =
      `${o.customer.firstName} ${o.customer.lastName}`.toLowerCase().includes(q) ||
      (o.customer.phone ?? "").includes(q) ||
      String(o.id).includes(q);
    const matchStatus = !filterStatus || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Sales Orders</h1>
          <p className="cp-page-sub">{orders.length} orders total</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Sale
        </button>
      </div>

      {/* ── New sale form ── */}
      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>Create Sales Order</h2>
            <button className="mv-close-btn" onClick={resetForm}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: "16px 20px" }}>

            {/* Row 1 — Customer + Date */}
            <div className="form-row">
              <div className="form-group">
                <label>Customer <span className="req">*</span></label>
                <select value={form.customerId} onChange={(e) => setForm((p) => ({ ...p, customerId: e.target.value }))} required>
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName}{c.phone ? ` — ${c.phone}` : ""}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Order Date</label>
                <input type="date" value={form.orderDate} onChange={(e) => setForm((p) => ({ ...p, orderDate: e.target.value }))} />
              </div>
            </div>

            {/* Row 2 — Payment Status */}
            <div className="form-row">
              <div className="form-group">
                <label>Payment Status</label>
                <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                  <option value="Paid">Paid — full payment received</option>
                  <option value="Credit">Credit — pay later</option>
                  <option value="Pending">Pending — awaiting payment</option>
                </select>
              </div>
              <div className="form-group">
                <label>Remarks / Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="e.g. Warranty claim, urgent delivery..."
                />
              </div>
            </div>

            {/* Parts lines */}
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginTop: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: ".78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".4px", color: "var(--muted)" }}>
                  Parts / Items
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>+ Add Part</button>
              </div>

              {/* Header row */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 80px 110px 90px 28px", gap: 8, marginBottom: 4 }}>
                {["Part", "Qty", "Unit Price (Rs.)", "Line Total", ""].map((h) => (
                  <span key={h} style={{ fontSize: ".72rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".3px" }}>{h}</span>
                ))}
              </div>

              {form.items.map((item, idx) => {
                const lineTotal = (parseInt(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0);
                return (
                  <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 80px 110px 90px 28px", gap: 8, alignItems: "center", marginBottom: 8 }}>
                    <select value={item.productId} onChange={(e) => updateItem(idx, "productId", e.target.value)} required
                      style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit" }}>
                      <option value="">Select part</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.stockQty === 0}>
                          {p.name}{p.brand ? ` (${p.brand})` : ""} — Stock: {p.stockQty}
                        </option>
                      ))}
                    </select>
                    <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, "quantity", e.target.value)} required
                      style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit", width: "100%" }} />
                    <input type="number" step="0.01" min="0.01" value={item.unitPrice} onChange={(e) => updateItem(idx, "unitPrice", e.target.value)} required
                      style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit", width: "100%" }} />
                    <span style={{ fontSize: ".84rem", fontWeight: 600, color: "var(--text)", textAlign: "right" }}>
                      Rs.{lineTotal.toFixed(2)}
                    </span>
                    {form.items.length > 1
                      ? <button type="button" className="btn btn-delete btn-sm" style={{ padding: "4px 7px" }} onClick={() => removeItem(idx)}>x</button>
                      : <span />}
                  </div>
                );
              })}

              {/* Order total */}
              <div style={{ display: "flex", justifyContent: "flex-end", borderTop: "1px solid var(--border)", paddingTop: 10, marginTop: 4 }}>
                <div style={{ textAlign: "right", fontSize: ".84rem" }}>
                  <span style={{ color: "var(--muted)", marginRight: 16 }}>Order Total</span>
                  <strong style={{ fontSize: "1rem" }}>Rs.{formTotal.toFixed(2)}</strong>
                </div>
              </div>
            </div>

            {error && <p className="field-error" style={{ marginTop: 8 }}>{error}</p>}

            <div className="form-actions" style={{ marginTop: 12 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Creating..." : "Create Order"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Filters ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <div className="search-bar" style={{ flex: 1, marginBottom: 0 }}>
          <input
            placeholder="Search by customer name, phone, or order #..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit" }}
        >
          <option value="">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Credit">Credit</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* ── Table + Detail panel ── */}
      <div className="two-col">
        <div>
          <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Order #</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((o) => (
                <tr
                  key={o.id}
                  className={selected?.id === o.id ? "row-selected" : ""}
                  onClick={() => setSelected(o)}
                  style={{ cursor: "pointer" }}
                >
                  <td><strong>#{o.id}</strong></td>
                  <td>{new Date(o.orderDate).toLocaleDateString()}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.customer.firstName} {o.customer.lastName}</div>
                    {o.customer.phone && <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>{o.customer.phone}</div>}
                  </td>
                  <td style={{ color: "var(--muted)" }}>{o.orderItems.length} item{o.orderItems.length !== 1 ? "s" : ""}</td>
                  <td><strong>Rs.{total(o.orderItems).toFixed(2)}</strong></td>
                  <td><span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button className="btn btn-delete btn-sm" onClick={() => handleDelete(o.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="empty-msg">No orders found.</td></tr>
              )}
            </tbody>
          </table>
          </div>
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </div>

        {/* ── Order detail panel ── */}
        {selected && (
          <div className="detail-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <h3>Order #{selected.id}</h3>
              <button className="mv-close-btn" onClick={() => setSelected(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: ".82rem", marginBottom: 12 }}>
              <div><strong>Customer:</strong> {selected.customer.firstName} {selected.customer.lastName}</div>
              {selected.customer.phone && <div><strong>Phone:</strong> {selected.customer.phone}</div>}
              <div><strong>Email:</strong> {selected.customer.email}</div>
              <div><strong>Date:</strong> {new Date(selected.orderDate).toLocaleDateString()}</div>
              <div>
                <strong>Status:</strong>{" "}
                <span className={`badge badge-${selected.status.toLowerCase()}`}>{selected.status}</span>
              </div>
              {selected.notes && (
                <div style={{ marginTop: 4, padding: "6px 10px", background: "var(--bg)", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontStyle: "italic" }}>
                  {selected.notes}
                </div>
              )}
            </div>

            <table className="data-table">
              <thead><tr><th>Part</th><th>Qty</th><th>Unit</th><th>Sub</th></tr></thead>
              <tbody>
                {selected.orderItems.map((i) => (
                  <tr key={i.productId}>
                    <td>{i.productName}</td>
                    <td>{i.quantity}</td>
                    <td>Rs.{i.unitPrice.toFixed(2)}</td>
                    <td>Rs.{(i.quantity * i.unitPrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3}><strong>Total</strong></td>
                  <td><strong>Rs.{total(selected.orderItems).toFixed(2)}</strong></td>
                </tr>
              </tfoot>
            </table>

            <div style={{ borderTop: "1px solid var(--border)", marginTop: 12, paddingTop: 12, display: "flex", gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>Print</button>
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(selected.id)}>Delete</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
