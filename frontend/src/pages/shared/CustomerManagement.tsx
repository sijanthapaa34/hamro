import { useState, useEffect, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { customerApi, dashboardApi } from "../../api/api";
import type { CustomerDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

export default function CustomerManagement() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", address: "" });
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<{
    id: number; name: string; email: string; phone?: string;
    vehicles: { vehicleNumber: string }[];
  }[]>([]);
  const [page, setPage] = useState(1);

  const load = () => customerApi.getAll().then((d) => setCustomers(d as CustomerDto[]));
  useEffect(() => { load(); }, []);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const reset = () => {
    setForm({ firstName: "", lastName: "", email: "", phone: "", address: "" });
    setEditId(null);
    setShowForm(false);
  };

  const handleEdit = (c: CustomerDto) => {
    setForm({ firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone || "", address: c.address || "" });
    setEditId(c.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (editId) await customerApi.update(editId, form);
    else await customerApi.create(form);
    reset();
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this customer?")) return;
    await customerApi.delete(id);
    load();
  };

  const handleSearch = async () => {
    if (!search.trim()) return;
    const r = await dashboardApi.customerSearch(search);
    setSearchResults(r as typeof searchResults);
  };

  const filtered = customers.filter((c) =>
    `${c.firstName} ${c.lastName} ${c.email} ${c.phone ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Customer Management</h1>
          <p className="cp-page-sub">{customers.length} registered customers</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true); }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Register Customer
        </button>
      </div>

      {/* Register / Edit form */}
      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>{editId ? "Edit Customer" : "Register New Customer"}</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: "16px 20px" }}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name <span className="req">*</span></label>
                <input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Last Name <span className="req">*</span></label>
                <input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Email <span className="req">*</span></label>
                <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <input value={form.address} onChange={(e) => set("address", e.target.value)} />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">{editId ? "Update" : "Register"}</button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Search — server-side (searches by vehicle number too) */}
      <div className="search-bar">
        <input
          placeholder="Search by name, phone, or vehicle number..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); if (!e.target.value) setSearchResults([]); }}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button className="btn btn-primary btn-sm" onClick={handleSearch}>Search</button>
      </div>
      {searchResults.length > 0 && (
        <div className="search-results">
          {searchResults.map((r) => (
            <div
              key={r.id}
              className="search-result-item"
              onClick={() => { navigate(`/customers/${r.id}`); setSearchResults([]); setSearch(""); }}
            >
              <strong>{r.name}</strong> — {r.email}
              {r.phone && ` | ${r.phone}`}
              {r.vehicles.length > 0 && (
                <span className="badge" style={{ marginLeft: 8 }}>
                  {r.vehicles.map((v) => v.vehicleNumber).join(", ")}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Customer table — clicking a row navigates to full detail page */}
      <table className="data-table">
        <thead>
          <tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((c) => (
            <tr
              key={c.id}
              style={{ cursor: "pointer" }}
              onClick={() => navigate(`/customers/${c.id}`)}
            >
              <td>
                <span style={{ fontWeight: 600, color: "var(--primary)" }}>
                  {c.firstName} {c.lastName}
                </span>
              </td>
              <td>{c.email}</td>
              <td>{c.phone || "—"}</td>
              <td>{new Date(c.createdAt).toLocaleDateString()}</td>
              <td onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
                <button className="btn btn-edit btn-sm" onClick={() => handleEdit(c)}>Edit</button>
                <button className="btn btn-delete btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr><td colSpan={5} className="empty-msg">No customers found.</td></tr>
          )}
        </tbody>
      </table>
      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  );
}
