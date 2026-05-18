import { useState, useEffect, type FormEvent } from "react";
import { staffApi } from "../../api/api";
import type { StaffDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

export default function StaffManagement() {
  const [staff, setStaff] = useState<StaffDto[]>([]);
  const [selected, setSelected] = useState<StaffDto | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", role: "Staff" });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [msg, setMsg] = useState("");

  const load = () => staffApi.getAll().then((d) => setStaff(d as StaffDto[]));
  useEffect(() => { load(); }, []);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const reset = () => {
    setForm({ fullName: "", email: "", phone: "", role: "Staff" });
    setEditId(null);
    setShowForm(false);
    setMsg("");
  };

  const handleEdit = (s: StaffDto) => {
    setForm({ fullName: s.fullName, email: s.email, phone: s.phone || "", role: s.role });
    setEditId(s.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      if (editId) {
        await staffApi.update(editId, { fullName: form.fullName, email: form.email, phone: form.phone, role: form.role });
      } else {
        await staffApi.create(form);
      }
      reset();
      load();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Failed to save staff.");
    }
  };

  const handleToggleActive = async (s: StaffDto) => {
    if (s.isActive) {
      if (!confirm(`Deactivate ${s.fullName}? They will no longer be able to log in.`)) return;
      await staffApi.deactivate(s.id);
    } else {
      await staffApi.activate(s.id);
    }
    load();
    if (selected?.id === s.id) setSelected((p) => p ? { ...p, isActive: !p.isActive } : p);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Permanently delete this staff member?")) return;
    await staffApi.delete(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  const filtered = staff.filter((s) =>
    `${s.fullName} ${s.email} ${s.phone ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Staff Management</h1>
          <p className="cp-page-sub">{staff.length} staff members · {staff.filter((s) => s.isActive).length} active</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true); }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Staff
        </button>
      </div>

      {msg && <div className="cp-alert cp-alert--error">{msg}</div>}

      {/* Add / Edit form */}
      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>{editId ? "Edit Staff Member" : "Add New Staff"}</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: "16px 20px" }}>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name <span className="req">*</span></label>
                <input value={form.fullName} onChange={(e) => set("fullName", e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Email <span className="req">*</span></label>
                <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
              <div className="form-group">
                <label>Role <span className="req">*</span></label>
                <select value={form.role} onChange={(e) => set("role", e.target.value)}>
                  <option value="Staff">Staff</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
            {!editId && (
              <div className="cp-alert cp-alert--ok" style={{ margin: "4px 0 8px" }}>
                A temporary password will be auto-generated and emailed to the staff member.
              </div>
            )}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">{editId ? "Update" : "Create"}</button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="search-bar">
        <input
          placeholder="Search by name, email, phone..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      <div className="two-col">
        <div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((s) => (
                <tr
                  key={s.id}
                  className={selected?.id === s.id ? "row-selected" : ""}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelected(s)}
                >
                  <td><strong>{s.fullName}</strong></td>
                  <td>{s.email}</td>
                  <td>{s.phone || "—"}</td>
                  <td>
                    <span className={`badge ${s.role === "Admin" ? "badge-admin" : "badge-staff"}`}>{s.role}</span>
                  </td>
                  <td>
                    <span className={`badge ${s.isActive ? "badge-paid" : "badge-cancelled"}`}>
                      {s.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
                    <button className="btn btn-edit btn-sm" onClick={() => handleEdit(s)}>Edit</button>
                    <button
                      className={`btn btn-sm ${s.isActive ? "btn-secondary" : "btn-primary"}`}
                      onClick={() => handleToggleActive(s)}
                    >
                      {s.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button className="btn btn-delete btn-sm" onClick={() => handleDelete(s.id)}>Del</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="empty-msg">No staff found.</td></tr>
              )}
            </tbody>
          </table>
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="detail-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <h3>{selected.fullName}</h3>
              <button className="mv-close-btn" onClick={() => setSelected(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
              <span className={`badge ${selected.role === "Admin" ? "badge-admin" : "badge-staff"}`}>{selected.role}</span>
              <span className={`badge ${selected.isActive ? "badge-paid" : "badge-cancelled"}`}>
                {selected.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: ".82rem", marginBottom: 14 }}>
              <div>{selected.email}</div>
              {selected.phone && <div>{selected.phone}</div>}
              <div style={{ color: "var(--muted)", fontSize: ".74rem" }}>
                Joined {new Date(selected.createdAt).toLocaleDateString()}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button className="btn btn-edit btn-sm" onClick={() => handleEdit(selected)}>Edit Details</button>
              <button
                className={`btn btn-sm ${selected.isActive ? "btn-secondary" : "btn-primary"}`}
                onClick={() => handleToggleActive(selected)}
              >
                {selected.isActive ? "Deactivate Account" : "Activate Account"}
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  if (!confirm(`Reset password for ${selected.fullName}? A new temporary password will be emailed to them.`)) return;
                  await staffApi.resetPassword(selected.id);
                  alert("Password reset. Credentials emailed.");
                }}
              >
                Reset Password
              </button>
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(selected.id)}>Delete Permanently</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
