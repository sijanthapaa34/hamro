import { useState, useEffect, type FormEvent } from "react";
import { purchaseInvoiceApi, supplierApi, productApi } from "../../api/api";
import type { PurchaseInvoiceDto, SupplierDto, ProductDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

export default function PurchaseInvoices() {
  const [invoices, setInvoices] = useState<PurchaseInvoiceDto[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([]);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<PurchaseInvoiceDto | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ supplierId: "", notes: "", items: [{ productId: "", quantity: "", unitCost: "" }] });

  const load = () => purchaseInvoiceApi.getAll().then((d) => setInvoices(d as PurchaseInvoiceDto[]));

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this purchase invoice? This cannot be undone.")) return;
    await purchaseInvoiceApi.delete(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  useEffect(() => {
    load();
    supplierApi.getAll().then((d) => setSuppliers(d as SupplierDto[]));
    productApi.getAll().then((d) => setProducts(d as ProductDto[]));
  }, []);

  const addItem = () => setForm((p) => ({ ...p, items: [...p.items, { productId: "", quantity: "", unitCost: "" }] }));

  const updateItem = (idx: number, k: string, v: string) => {
    setForm((p) => {
      const items = [...p.items];
      items[idx] = { ...items[idx], [k]: v };
      return { ...p, items };
    });
  };

  const removeItem = (idx: number) => setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }));

  const resetForm = () => {
    setForm({ supplierId: "", notes: "", items: [{ productId: "", quantity: "", unitCost: "" }] });
    setShowForm(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await purchaseInvoiceApi.create({
      supplierId: parseInt(form.supplierId),
      notes: form.notes,
      items: form.items.map((i) => ({ productId: parseInt(i.productId), quantity: parseInt(i.quantity), unitCost: parseFloat(i.unitCost) })),
    });
    resetForm(); load();
  };

  const filtered = invoices.filter((inv) =>
    inv.supplierName.toLowerCase().includes(search.toLowerCase())
  );

  const totalItems = (inv: PurchaseInvoiceDto) => inv.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Purchase Invoices</h1>
          <p className="cp-page-sub">{invoices.length} purchase records</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Purchase
        </button>
      </div>

      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>Create Purchase Invoice</h2>
            <button className="mv-close-btn" onClick={resetForm}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: "16px 20px" }}>
            <div className="form-row">
              <div className="form-group">
                <label>Supplier <span className="req">*</span></label>
                <select value={form.supplierId} onChange={(e) => setForm((p) => ({ ...p, supplierId: e.target.value }))} required>
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} placeholder="Optional notes..." />
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginTop: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: ".78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".4px", color: "var(--muted)" }}>Items</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>+ Add Item</button>
              </div>
              {form.items.map((item, idx) => (
                <div className="form-row" key={idx} style={{ alignItems: "flex-end" }}>
                  <div className="form-group" style={{ flex: 2 }}>
                    <label>Product</label>
                    <select value={item.productId} onChange={(e) => updateItem(idx, "productId", e.target.value)} required>
                      <option value="">Select product</option>
                      {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Qty</label>
                    <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, "quantity", e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Unit Cost (£)</label>
                    <input type="number" step="0.01" min="0.01" value={item.unitCost} onChange={(e) => updateItem(idx, "unitCost", e.target.value)} required />
                  </div>
                  {form.items.length > 1 && (
                    <button type="button" className="btn btn-delete btn-sm" style={{ marginBottom: 10 }} onClick={() => removeItem(idx)}>✕</button>
                  )}
                </div>
              ))}
            </div>

            <div className="form-actions" style={{ marginTop: 12 }}>
              <button type="submit" className="btn btn-primary">Create Invoice</button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="search-bar">
        <input placeholder="Search by supplier name..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="two-col">
        <div>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Date</th><th>Supplier</th><th>Items</th><th>Total</th><th>Notes</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((inv) => (
                <tr key={inv.id} className={selected?.id === inv.id ? "row-selected" : ""} onClick={() => setSelected(inv)} style={{ cursor: "pointer" }}>
                  <td><strong>#{inv.id}</strong></td>
                  <td>{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                  <td>{inv.supplierName}</td>
                  <td>{totalItems(inv)} units</td>
                  <td><strong>£{inv.totalAmount.toFixed(2)}</strong></td>
                  <td style={{ color: "var(--muted)", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{inv.notes || "—"}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button className="btn btn-delete btn-sm" onClick={() => handleDelete(inv.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="empty-msg">No purchase invoices found.</td></tr>}
            </tbody>
          </table>
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </div>

        {selected && (
          <div className="detail-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <h3>Invoice #{selected.id}</h3>
              <button className="mv-close-btn" onClick={() => setSelected(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: ".82rem", marginBottom: 12 }}>
              <div><strong>Supplier:</strong> {selected.supplierName}</div>
              <div><strong>Date:</strong> {new Date(selected.invoiceDate).toLocaleDateString()}</div>
              {selected.notes && <div><strong>Notes:</strong> {selected.notes}</div>}
            </div>
            <table className="data-table">
              <thead><tr><th>Product</th><th>Qty</th><th>Unit Cost</th><th>Subtotal</th></tr></thead>
              <tbody>
                {selected.items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.productName}</td>
                    <td>{i.quantity}</td>
                    <td>£{i.unitCost.toFixed(2)}</td>
                    <td>£{(i.quantity * i.unitCost).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td colSpan={3}><strong>Total</strong></td><td><strong>£{selected.totalAmount.toFixed(2)}</strong></td></tr>
              </tfoot>
            </table>
            <div style={{ borderTop: "1px solid var(--border)", marginTop: 14, paddingTop: 14 }}>
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(selected.id)}>Delete Invoice</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}