import { useState, useEffect } from "react";
import { partRequestApi } from "../../api/api";
import type { PartRequestDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;
const API_BASE = "http://localhost:5033";
const STATUSES = ["Pending", "Reviewing", "Sourcing", "Available", "Fulfilled", "Cancelled"];

export default function AdminPartRequests() {
  const [requests, setRequests] = useState<PartRequestDto[]>([]);
  const [selected, setSelected] = useState<PartRequestDto | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = () => partRequestApi.getAll().then((d) => setRequests(d as PartRequestDto[]));
  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id: number, status: string) => {
    setUpdatingId(id);
    await partRequestApi.updateStatus(id, { status });
    setUpdatingId(null);
    load();
    if (selected?.id === id) setSelected((p) => p ? { ...p, status } : p);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this part request?")) return;
    await partRequestApi.delete(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  const filtered = requests.filter((r) => {
    const matchSearch = `${r.partName} ${r.customerName ?? ""} ${r.vehicleNumber ?? ""}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const urgencyColor: Record<string, string> = {
    Low: "badge-cancelled",
    Normal: "",
    High: "badge-pending",
    Emergency: "badge-credit",
  };

  const statusColor: Record<string, string> = {
    Pending: "badge-pending",
    Reviewing: "badge-staff",
    Sourcing: "badge-vendor",
    Available: "badge-confirmed",
    Fulfilled: "badge-completed",
    Cancelled: "badge-cancelled",
  };

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Part Requests</h1>
          <p className="cp-page-sub">{requests.length} total requests</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <div className="search-bar" style={{ flex: 1, marginBottom: 0 }}>
          <input
            placeholder="Search by part name, customer, vehicle..."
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
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="two-col">
        <div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Part</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Qty</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((r) => (
                <tr
                  key={r.id}
                  className={selected?.id === r.id ? "row-selected" : ""}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelected(r)}
                >
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.partName}</div>
                    {r.partCategory && <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>{r.partCategory}</div>}
                  </td>
                  <td>{r.customerName ?? "—"}</td>
                  <td>{r.vehicleNumber ?? r.plateNumber ?? "—"}</td>
                  <td>{r.quantity}</td>
                  <td><span className={`badge ${urgencyColor[r.urgency] ?? ""}`}>{r.urgency}</span></td>
                  <td>
                    <select
                      value={r.status}
                      disabled={updatingId === r.id}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => { e.stopPropagation(); handleStatusChange(r.id, e.target.value); }}
                      style={{ padding: "2px 6px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".77rem", fontFamily: "inherit" }}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button className="btn btn-delete btn-sm" onClick={() => handleDelete(r.id)}>Del</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="empty-msg">No part requests found.</td></tr>
              )}
            </tbody>
          </table>
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="detail-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <h3>{selected.partName}</h3>
              <button className="mv-close-btn" onClick={() => setSelected(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
              <span className={`badge ${statusColor[selected.status] ?? ""}`}>{selected.status}</span>
              <span className={`badge ${urgencyColor[selected.urgency] ?? ""}`}>{selected.urgency}</span>
              {selected.needsInstallation && <span className="badge badge-confirmed">Needs Install</span>}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: ".82rem", marginBottom: 12 }}>
              <div><strong>Customer:</strong> {selected.customerName ?? "—"}</div>
              <div><strong>Vehicle:</strong> {selected.vehicleNumber ?? selected.plateNumber ?? "—"}{selected.vehicleMake ? ` · ${selected.vehicleMake} ${selected.vehicleModel}` : ""}</div>
              <div><strong>Quantity:</strong> {selected.quantity}</div>
              {selected.partCategory && <div><strong>Category:</strong> {selected.partCategory}</div>}
              {selected.preferredBrand && <div><strong>Brand:</strong> {selected.preferredBrand}</div>}
              {selected.fulfillmentMethod && <div><strong>Fulfillment:</strong> {selected.fulfillmentMethod}</div>}
              {selected.preferredAppointmentDate && <div><strong>Preferred Date:</strong> {new Date(selected.preferredAppointmentDate).toLocaleDateString()}</div>}
              {selected.description && (
                <div style={{ marginTop: 4, padding: "8px 10px", background: "var(--bg)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                  {selected.description}
                </div>
              )}
            </div>

            {/* Photos */}
            {selected.photos && selected.photos.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: ".74rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".4px", marginBottom: 6 }}>Photos</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {selected.photos.map((p) => (
                    <img key={p} src={`${API_BASE}${p}`} alt="part" style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 6, border: "1px solid var(--border)" }} />
                  ))}
                </div>
              </div>
            )}

            {/* Status update */}
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
              <div style={{ fontSize: ".74rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".4px", marginBottom: 6 }}>Update Status</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    className={`btn btn-sm ${selected.status === s ? "btn-primary" : "btn-secondary"}`}
                    disabled={updatingId === selected.id}
                    onClick={() => handleStatusChange(selected.id, s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border)", marginTop: 12, paddingTop: 12 }}>
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(selected.id)}>Delete Request</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
