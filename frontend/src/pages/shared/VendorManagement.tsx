import { useState, useEffect, type FormEvent } from "react";
import { supplierApi } from "../../api/api";
import type { SupplierDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

export default function VendorManagement() {
  const [vendors, setVendors]     = useState<SupplierDto[]>([]);
  const [showForm, setShowForm]   = useState(false);
  const [editId, setEditId]       = useState<number | null>(null);
  const [selected, setSelected]   = useState<SupplierDto | null>(null);
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState("");
  const [form, setForm]           = useState({ name: "", email: "", phone: "", address: "", contactPerson: "" });
  const [accessModal, setAccessModal] = useState<{ id: number; name: string } | null>(null);
  const [msg, setMsg]             = useState("");
  const [saving, setSaving]       = useState(false);

  const load = () => supplierApi.getAll().then((d) => setVendors(d as SupplierDto[]));
  useEffect(() => { load(); }, []);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const reset = () => {
    setForm({ name: "", email: "", phone: "", address: "", contactPerson: "" });
    setEditId(null); setShowForm(false); setMsg("");
  };

  const handleEdit = (v: SupplierDto) => {
    setForm({ name: v.name, email: v.email, phone: v.phone || "", address: v.address || "", contactPerson: v.contactPerson || "" });
    setEditId(v.id); setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setMsg(""); setSaving(true);
    try {
      if (editId) {
        await supplierApi.update(editId, {
          name: form.name, email: form.email, phone: form.phone,
          address: form.address, contactPerson: form.contactPerson,
        });
      } else {
        await supplierApi.create({
          name: form.name, email: form.email, phone: form.phone,
          address: form.address, contactPerson: form.contactPerson,
        });
      }
      reset(); load();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Failed to save vendor.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (v: SupplierDto) => {
    if (v.isActive) {
      if (!confirm(`Deactivate ${v.name}? They will lose access to the portal.`)) return;
      await supplierApi.deactivate(v.id);
    } else {
      await supplierApi.activate(v.id);
    }
    load();
    if (selected?.id === v.id) setSelected((p) => p ? { ...p, isActive: !p.isActive } : p);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this vendor? This cannot be undone.")) return;
    await supplierApi.delete(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  const handleGrantAccess = async () => {
    if (!accessModal) return;
    try {
      const res = await supplierApi.grantPortalAccess(accessModal.id) as { message: string };
      setMsg(res.message ?? "Access granted. Credentials emailed.");
      setAccessModal(null); load();
      if (selected?.id === accessModal.id) setSelected((p) => p ? { ...p, hasPortalAccess: true } : p);
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Failed.");
    }
  };

  const handleRevokeAccess = async (id: number) => {
    if (!confirm("Revoke this vendor's portal access?")) return;
    await supplierApi.revokePortalAccess(id);
    load();
    if (selected?.id === id) setSelected((p) => p ? { ...p, hasPortalAccess: false } : p);
  };

  const filtered = vendors.filter((v) =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.email.toLowerCase().includes(search.toLowerCase()) ||
    (v.contactPerson ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const isError = msg.toLowerCase().includes("fail") || msg.toLowerCase().includes("error");

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Vendor Management</h1>
          <p className="cp-page-sub">
            {vendors.length} vendors &middot; {vendors.filter((v) => v.isActive).length} active &middot; {vendors.filter((v) => v.hasPortalAccess).length} with portal access
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true); }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Vendor
        </button>
      </div>

      {msg && (
        <div className={`cp-alert ${isError ? "cp-alert--error" : "cp-alert--ok"}`}>{msg}</div>
      )}

      {/* ── Add / Edit form ── */}
      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>{editId ? "Edit Vendor" : "Add New Vendor"}</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: "16px 20px" }}>
            <div className="form-row">
              <div className="form-group">
                <label>Company Name <span className="req">*</span></label>
                <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Bosch Auto Parts" required />
              </div>
              <div className="form-group">
                <label>Email <span className="req">*</span></label>
                <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="vendor@company.com" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+977 98XXXXXXXX" />
              </div>
              <div className="form-group">
                <label>Contact Person</label>
                <input value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} placeholder="Full name of contact" />
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, City" />
            </div>
            {!editId && (
              <div className="cp-alert cp-alert--ok" style={{ margin: "4px 0 8px" }}>
                A temporary password will be auto-generated and emailed to the vendor for portal access.
              </div>
            )}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : editId ? "Update Vendor" : "Create Vendor"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Grant / Reset portal access modal ── */}
      {accessModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="cp-form-card" style={{ width: 380, margin: 0 }}>
            <div className="cp-form-header">
              <h2>
                {vendors.find((v) => v.id === accessModal.id)?.hasPortalAccess
                  ? "Reset Portal Password"
                  : "Grant Portal Access"}
              </h2>
              <button className="mv-close-btn" onClick={() => setAccessModal(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <p style={{ fontSize: ".82rem", color: "var(--muted)", marginBottom: 16 }}>
                A new temporary password will be auto-generated and emailed to{" "}
                <strong>{accessModal.name}</strong>. They will be required to change it on first login.
              </p>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={handleGrantAccess}>Confirm</button>
                <button className="btn btn-secondary" onClick={() => setAccessModal(null)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Search ── */}
      <div className="search-bar">
        <input
          placeholder="Search by name, email, or contact person..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {/* ── Table + Detail panel ── */}
      <div className="two-col">
        <div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Contact Person</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Portal</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((v) => (
                  <tr
                    key={v.id}
                    className={selected?.id === v.id ? "row-selected" : ""}
                    onClick={() => setSelected(v)}
                    style={{ cursor: "pointer" }}
                  >
                    <td><strong>{v.name}</strong></td>
                    <td>{v.contactPerson || "—"}</td>
                    <td>{v.email}</td>
                    <td>
                      <span className={`badge ${v.isActive ? "badge-paid" : "badge-cancelled"}`}>
                        {v.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${v.hasPortalAccess ? "badge-confirmed" : "badge-cancelled"}`}>
                        {v.hasPortalAccess ? "Active" : "No access"}
                      </span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-edit btn-sm" onClick={() => handleEdit(v)}>Edit</button>
                      <button
                        className={`btn btn-sm ${v.isActive ? "btn-secondary" : "btn-primary"}`}
                        onClick={() => handleToggleActive(v)}
                      >
                        {v.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button className="btn btn-delete btn-sm" onClick={() => handleDelete(v.id)}>Del</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="empty-msg">No vendors found.</td></tr>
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

            <p style={{ fontSize: ".74rem", color: "var(--muted)", marginBottom: 10 }}>
              Added {new Date(selected.createdAt).toLocaleDateString()}
            </p>

            <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
              <span className={`badge ${selected.isActive ? "badge-paid" : "badge-cancelled"}`}>
                {selected.isActive ? "Active" : "Inactive"}
              </span>
              <span className={`badge ${selected.hasPortalAccess ? "badge-confirmed" : "badge-cancelled"}`}>
                {selected.hasPortalAccess ? "Portal: Active" : "No portal"}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: ".82rem", marginBottom: 14 }}>
              <div><strong>Email:</strong> {selected.email}</div>
              {selected.phone && <div><strong>Phone:</strong> {selected.phone}</div>}
              {selected.contactPerson && <div><strong>Contact:</strong> {selected.contactPerson}</div>}
              {selected.address && <div><strong>Address:</strong> {selected.address}</div>}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              <button className="btn btn-edit btn-sm" onClick={() => handleEdit(selected)}>
                Edit Details
              </button>
              <button
                className={`btn btn-sm ${selected.isActive ? "btn-secondary" : "btn-primary"}`}
                onClick={() => handleToggleActive(selected)}
              >
                {selected.isActive ? "Deactivate Vendor" : "Activate Vendor"}
              </button>
              {!selected.hasPortalAccess ? (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setAccessModal({ id: selected.id, name: selected.name })}
                >
                  Grant Portal Access
                </button>
              ) : (
                <>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setAccessModal({ id: selected.id, name: selected.name })}
                  >
                    Reset Portal Password
                  </button>
                  <button
                    className="btn btn-delete btn-sm"
                    onClick={() => handleRevokeAccess(selected.id)}
                  >
                    Revoke Portal Access
                  </button>
                </>
              )}
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(selected.id)}>
                Delete Vendor
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
