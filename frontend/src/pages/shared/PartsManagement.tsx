import { useState, useEffect, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { productApi, categoryApi, supplierApi, uploadApi } from "../../api/api";
import type { ProductDto, CategoryDto, SupplierDto } from "../../types";
import Pagination from "../../components/Pagination";
import PhotoGallery from "../../components/PhotoGallery";

const PAGE_SIZE = 10;
const API_BASE = "http://localhost:5033";

const UNITS = ["pcs", "set", "pair", "litre", "kg", "g", "m", "box", "roll"];

const emptyForm = {
  name: "", sku: "", price: "", costPrice: "", stockQty: "0", minStockQty: "5",
  brand: "", unit: "", description: "", categoryId: "", supplierId: "",
};

export default function PartsManagement() {
  const [products, setProducts]   = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [suppliers, setSuppliers]  = useState<SupplierDto[]>([]);
  const [showForm, setShowForm]    = useState(false);
  const [editId, setEditId]        = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [selected, setSelected]    = useState<ProductDto | null>(null);
  const [search, setSearch]        = useState("");
  const [filterCat, setFilterCat]  = useState("");
  const [filterSupplier, setFilterSupplier] = useState("");
  const [page, setPage]            = useState(1);
  const [form, setForm]            = useState(emptyForm);
  const [saving, setSaving]        = useState(false);
  const [error, setError]          = useState("");

  const load = () => productApi.getAll().then((d) => setProducts(d as ProductDto[]));

  useEffect(() => {
    load();
    categoryApi.getAll().then((d) => setCategories(d as CategoryDto[]));
    supplierApi.getAll().then((d) => setSuppliers(d as SupplierDto[]));
  }, []);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const reset = () => {
    setForm(emptyForm);
    setEditId(null); setShowForm(false); setError("");
  };

  const handleEdit = (p: ProductDto) => {
    setForm({
      name: p.name, sku: p.sku,
      price: String(p.price),
      costPrice: p.costPrice != null ? String(p.costPrice) : "",
      stockQty: String(p.stockQty),
      minStockQty: String(p.minStockQty ?? 5),
      brand: p.brand ?? "",
      unit: p.unit ?? "",
      description: p.description ?? "",
      categoryId: String(p.categoryId),
      supplierId: String(p.supplierId),
    });
    setEditId(p.id); setShowForm(true); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        price: parseFloat(form.price),
        costPrice: form.costPrice ? parseFloat(form.costPrice) : null,
        stockQty: parseInt(form.stockQty),
        minStockQty: parseInt(form.minStockQty || "5"),
        brand: form.brand.trim() || null,
        unit: form.unit || null,
        description: form.description.trim() || null,
        categoryId: parseInt(form.categoryId),
        supplierId: parseInt(form.supplierId),
      };
      if (editId) await productApi.update(editId, payload);
      else await productApi.create(payload);
      reset(); load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save part.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this part? This cannot be undone.")) return;
    await productApi.delete(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(q)
      || p.sku.toLowerCase().includes(q)
      || (p.brand ?? "").toLowerCase().includes(q);
    const matchCat = !filterCat || String(p.categoryId) === filterCat;
    const matchSup = !filterSupplier || String(p.supplierId) === filterSupplier;
    return matchSearch && matchCat && matchSup;
  });

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const lowStockCount = products.filter((p) => p.stockQty <= (p.minStockQty ?? 5)).length;

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Parts &amp; Inventory</h1>
          <p className="cp-page-sub">
            {products.length} parts
            {lowStockCount > 0 && (
              <span className="badge badge-pending" style={{ marginLeft: 8 }}>{lowStockCount} low stock</span>
            )}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true); }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Part
        </button>
      </div>

      {/* ── Add / Edit form ── */}
      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>{editId ? "Edit Part" : "Add New Part"}</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: "16px 20px" }}>

            {/* Row 1 — Name + SKU */}
            <div className="form-row">
              <div className="form-group">
                <label>Part Name <span className="req">*</span></label>
                <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Brake Pad Set" required />
              </div>
              <div className="form-group">
                <label>SKU / Part No. <span className="req">*</span></label>
                <input value={form.sku} onChange={(e) => set("sku", e.target.value)} placeholder="e.g. BP-2024-F" required />
              </div>
            </div>

            {/* Row 2 — Brand + Unit */}
            <div className="form-row">
              <div className="form-group">
                <label>Brand / Manufacturer</label>
                <input value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder="e.g. Bosch, NGK, Denso" />
              </div>
              <div className="form-group">
                <label>Unit</label>
                <select value={form.unit} onChange={(e) => set("unit", e.target.value)}>
                  <option value="">Select unit</option>
                  {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            {/* Row 3 — Selling Price + Cost Price */}
            <div className="form-row">
              <div className="form-group">
                <label>Selling Price (Rs.) <span className="req">*</span></label>
                <input type="number" step="0.01" min="0.01" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="0.00" required />
              </div>
              <div className="form-group">
                <label>Cost Price (Rs.) <span style={{ fontSize: ".72rem", color: "var(--muted)", fontWeight: 400 }}>buying price</span></label>
                <input type="number" step="0.01" min="0" value={form.costPrice} onChange={(e) => set("costPrice", e.target.value)} placeholder="0.00" />
              </div>
            </div>

            {/* Row 4 — Stock Qty + Min Stock */}
            <div className="form-row">
              <div className="form-group">
                <label>Stock Qty</label>
                <input type="number" min="0" value={form.stockQty} onChange={(e) => set("stockQty", e.target.value)} />
              </div>
              <div className="form-group">
                <label>Min Stock Level <span style={{ fontSize: ".72rem", color: "var(--muted)", fontWeight: 400 }}>low-stock alert</span></label>
                <input type="number" min="0" value={form.minStockQty} onChange={(e) => set("minStockQty", e.target.value)} />
              </div>
            </div>

            {/* Row 5 — Category + Supplier */}
            <div className="form-row">
              <div className="form-group">
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>Category <span className="req">*</span></span>
                  <Link to="/admin/categories" style={{ fontSize: ".72rem", color: "var(--primary)", fontWeight: 500 }}>
                    + Manage Categories
                  </Link>
                </label>
                <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} required>
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {categories.length === 0 && (
                  <p style={{ fontSize: ".75rem", color: "var(--warn-tx)", marginTop: 4 }}>
                    No categories found. <Link to="/admin/categories" style={{ color: "var(--primary)" }}>Add one first.</Link>
                  </p>
                )}
              </div>
              <div className="form-group">
                <label>Supplier <span className="req">*</span></label>
                <select value={form.supplierId} onChange={(e) => set("supplierId", e.target.value)} required>
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label>Description / Notes <span style={{ fontSize: ".72rem", color: "var(--muted)", fontWeight: 400 }}>compatibility, specs, internal notes</span></label>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={2}
                placeholder="e.g. Fits Toyota Corolla 2018-2023, front axle only"
                style={{ width: "100%", padding: "7px 9px", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontFamily: "inherit", fontSize: ".84rem", background: "var(--surface)", color: "var(--text)", resize: "vertical" }}
              />
            </div>

            {error && <p className="field-error">{error}</p>}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : editId ? "Update Part" : "Create Part"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Filters ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 180, marginBottom: 0 }}>
          <input
            placeholder="Search by name, SKU, or brand..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => { setFilterCat(e.target.value); setPage(1); }}
          style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit" }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          value={filterSupplier}
          onChange={(e) => { setFilterSupplier(e.target.value); setPage(1); }}
          style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit" }}
        >
          <option value="">All Suppliers</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* ── Table + Detail panel ── */}
      <div className="two-col">
        <div>
          <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Brand</th>
                <th>Sell Price</th>
                <th>Stock</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((p) => {
                const isLow = p.stockQty <= (p.minStockQty ?? 5);
                return (
                  <>
                    <tr
                      key={p.id}
                      className={`${isLow ? "row-warning" : ""} ${selected?.id === p.id ? "row-selected" : ""}`}
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelected(p)}
                    >
                      <td>
                        {p.photos?.length > 0
                          ? <img src={`${API_BASE}${p.photos[0]}`} alt={p.name} className="table-thumb" />
                          : <div className="table-thumb-placeholder" />}
                      </td>
                      <td>
                        <strong>{p.name}</strong>
                        {p.description && (
                          <div style={{ fontSize: ".72rem", color: "var(--muted)", marginTop: 1, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {p.description}
                          </div>
                        )}
                      </td>
                      <td style={{ color: "var(--muted)", fontSize: ".8rem" }}>{p.sku}</td>
                      <td style={{ color: "var(--muted)", fontSize: ".8rem" }}>{p.brand || "—"}</td>
                      <td>
                        <strong>Rs.{p.price.toFixed(2)}</strong>
                        {p.costPrice != null && (
                          <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>cost: Rs.{p.costPrice.toFixed(2)}</div>
                        )}
                      </td>
                      <td>
                        {isLow
                          ? <span className="text-danger">{p.stockQty} low</span>
                          : p.stockQty}
                        {p.unit && <span style={{ fontSize: ".72rem", color: "var(--muted)", marginLeft: 3 }}>{p.unit}</span>}
                      </td>
                      <td>{categories.find((c) => c.id === p.categoryId)?.name || "—"}</td>
                      <td onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
                        <button className="btn btn-edit btn-sm" onClick={() => handleEdit(p)}>Edit</button>
                        <button className="btn btn-delete btn-sm" onClick={() => handleDelete(p.id)}>Del</button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
                        >
                          {expandedId === p.id ? "Hide" : "Photos"}
                        </button>
                      </td>
                    </tr>
                    {expandedId === p.id && (
                      <tr key={`photos-${p.id}`}>
                        <td colSpan={8} style={{ padding: "12px 16px", background: "var(--bg)" }}>
                          <PhotoGallery
                            photos={p.photos || []}
                            onUpload={async (files) => { await uploadApi.productPhotos(p.id, files); load(); }}
                            onDelete={async (path) => { await uploadApi.deleteProductPhoto(p.id, path); load(); }}
                          />
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
              {paged.length === 0 && (
                <tr><td colSpan={8} className="empty-msg">No parts found.</td></tr>
              )}
            </tbody>
          </table>
          </div>
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </div>

        {/* ── Detail panel ── */}
        {selected && (
          <div className="detail-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <h3>{selected.name}</h3>
              <button className="mv-close-btn" onClick={() => setSelected(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {selected.photos?.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                {selected.photos.map((ph) => (
                  <img key={ph} src={`${API_BASE}${ph}`} alt={selected.name} style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 6, border: "1px solid var(--border)" }} />
                ))}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: ".82rem", marginBottom: 14 }}>
              <div><strong>SKU:</strong> {selected.sku}</div>
              {selected.brand && <div><strong>Brand:</strong> {selected.brand}</div>}
              {selected.unit && <div><strong>Unit:</strong> {selected.unit}</div>}
              <div>
                <strong>Selling Price:</strong> Rs.{selected.price.toFixed(2)}
                {selected.costPrice != null && (
                  <span style={{ color: "var(--muted)", marginLeft: 8, fontSize: ".78rem" }}>
                    (cost: Rs.{selected.costPrice.toFixed(2)} &mdash; margin: Rs.{(selected.price - selected.costPrice).toFixed(2)})
                  </span>
                )}
              </div>
              <div>
                <strong>Stock:</strong>{" "}
                {selected.stockQty <= (selected.minStockQty ?? 5)
                  ? <span className="text-danger">{selected.stockQty} — Low stock (min: {selected.minStockQty ?? 5})</span>
                  : <>{selected.stockQty} {selected.unit || ""}</>}
              </div>
              <div><strong>Category:</strong> {categories.find((c) => c.id === selected.categoryId)?.name || "—"}</div>
              <div><strong>Supplier:</strong> {suppliers.find((s) => s.id === selected.supplierId)?.name || "—"}</div>
              {selected.description && (
                <div style={{ marginTop: 4, padding: "8px 10px", background: "var(--bg)", borderRadius: "var(--radius)", border: "1px solid var(--border)", lineHeight: 1.5 }}>
                  {selected.description}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <button className="btn btn-edit btn-sm" onClick={() => handleEdit(selected)}>Edit</button>
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(selected.id)}>Delete</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
