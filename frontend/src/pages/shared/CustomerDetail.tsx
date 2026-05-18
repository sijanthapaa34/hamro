import { useState, useEffect, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { customerApi, vehicleApi, appointmentApi } from "../../api/api";
import type { CustomerDetailDto, VehicleDto, AppointmentDto } from "../../types";

const API_BASE = "http://localhost:5033";

const STATUS_CLASS: Record<string, string> = {
  Pending: "badge-pending", Confirmed: "badge-confirmed",
  "In Progress": "badge-confirmed", "Waiting for Parts": "badge-pending",
  "Ready for Pickup": "badge-completed", Completed: "badge-completed",
  Cancelled: "badge-cancelled", "No Show": "badge-cancelled",
};

const PRIORITY_CLASS: Record<string, string> = {
  Normal: "", Urgent: "badge-pending",
  Emergency: "badge-credit", VIP: "badge-admin",
};

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<CustomerDetailDto | null>(null);
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit form
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", email: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  // Add vehicle form
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({ vehicleNumber: "", make: "", model: "", year: "", color: "" });

  // Active tab
  const [tab, setTab] = useState<"vehicles" | "appointments" | "orders">("vehicles");

  const load = async () => {
    const cid = Number(id);
    const [detail, appts] = await Promise.all([
      customerApi.getDetail(cid) as Promise<CustomerDetailDto>,
      appointmentApi.byCustomer(cid) as Promise<AppointmentDto[]>,
    ]);
    setCustomer(detail);
    setAppointments(appts);
    setEditForm({
      firstName: detail.firstName, lastName: detail.lastName,
      email: detail.email, phone: detail.phone ?? "", address: detail.address ?? "",
    });
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg("");
    try {
      await customerApi.update(Number(id), editForm);
      setShowEdit(false);
      load();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Failed to save.");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this customer? This will also remove their vehicles and appointments.")) return;
    await customerApi.delete(Number(id));
    navigate(-1);
  };

  const handleAddVehicle = async (e: FormEvent) => {
    e.preventDefault();
    await vehicleApi.create({ ...vehicleForm, year: vehicleForm.year ? parseInt(vehicleForm.year) : null, customerId: Number(id) });
    setShowVehicleForm(false);
    setVehicleForm({ vehicleNumber: "", make: "", model: "", year: "", color: "" });
    load();
  };

  const handleDeleteVehicle = async (vid: number) => {
    if (!confirm("Remove this vehicle?")) return;
    await vehicleApi.delete(vid);
    load();
  };

  if (loading) return <div className="loading">Loading…</div>;
  if (!customer) return <div className="loading">Customer not found.</div>;

  const upcoming = appointments.filter((a) => !["Cancelled", "Completed", "No Show"].includes(a.status));
  const past = appointments.filter((a) => ["Cancelled", "Completed", "No Show"].includes(a.status));

  const TABS = [
    { key: "vehicles" as const,     label: `Vehicles (${customer.vehicles.length})` },
    { key: "appointments" as const, label: `Appointments (${appointments.length})` },
    { key: "orders" as const,       label: `Orders (${customer.orders.length})` },
  ];

  return (
    <div className="vd-page">
      {/* Top bar */}
      <div className="vd-topbar">
        <button className="vd-back-btn" onClick={() => navigate(-1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          Back
        </button>
        <div className="vd-topbar-actions">
          <button className="btn btn-edit btn-sm" onClick={() => setShowEdit((v) => !v)}>
            {showEdit ? "Cancel" : "Edit"}
          </button>
          <button className="btn btn-delete btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      {/* Hero */}
      <div className="od-hero" style={{ marginBottom: 20 }}>
        <div className="od-hero-info">
          <div className="od-hero-top">
            <div>
              <h1 className="od-order-num">{customer.firstName} {customer.lastName}</h1>
              <p className="od-order-date">Member since {new Date(customer.createdAt).toLocaleDateString()}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <span className="badge badge-confirmed">{customer.vehicles.length} vehicle{customer.vehicles.length !== 1 ? "s" : ""}</span>
              <span className="badge badge-paid">{appointments.filter((a) => a.status === "Completed").length} completed</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", padding: "10px 14px", background: "var(--bg)", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontSize: ".82rem", marginTop: 8 }}>
            <div>{customer.email}</div>
            {customer.phone && <div>{customer.phone}</div>}
            {customer.address && <div>{customer.address}</div>}
          </div>
        </div>
      </div>

      {/* Edit form */}
      {showEdit && (
        <div className="cp-form-card" style={{ marginBottom: 20 }}>
          <div className="cp-form-header">
            <h2>Edit Customer</h2>
            <button className="mv-close-btn" onClick={() => setShowEdit(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <form onSubmit={handleSave} style={{ padding: "16px 20px" }}>
            {msg && <div className="cp-alert cp-alert--error" style={{ marginBottom: 12 }}>{msg}</div>}
            <div className="form-row">
              <div className="form-group"><label>First Name <span className="req">*</span></label><input value={editForm.firstName} onChange={(e) => setEditForm((p) => ({ ...p, firstName: e.target.value }))} required /></div>
              <div className="form-group"><label>Last Name <span className="req">*</span></label><input value={editForm.lastName} onChange={(e) => setEditForm((p) => ({ ...p, lastName: e.target.value }))} required /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Email <span className="req">*</span></label><input type="email" value={editForm.email} onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))} required /></div>
              <div className="form-group"><label>Phone</label><input value={editForm.phone} onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label>Address</label><input value={editForm.address} onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))} /></div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, marginBottom: 20, borderBottom: "2px solid var(--border)" }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "8px 18px", border: "none", background: "none", cursor: "pointer",
              fontWeight: tab === t.key ? 700 : 400, fontFamily: "inherit", fontSize: ".84rem",
              borderBottom: tab === t.key ? "2px solid var(--primary)" : "2px solid transparent",
              color: tab === t.key ? "var(--primary)" : "var(--text)",
              marginBottom: -2,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── VEHICLES TAB ── */}
      {tab === "vehicles" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <button className="btn btn-primary btn-sm" onClick={() => setShowVehicleForm((v) => !v)}>
              {showVehicleForm ? "Cancel" : "+ Add Vehicle"}
            </button>
          </div>

          {showVehicleForm && (
            <div className="cp-form-card" style={{ marginBottom: 16 }}>
              <div className="cp-form-header"><h2>Add Vehicle</h2></div>
              <form onSubmit={handleAddVehicle} style={{ padding: "16px 20px" }}>
                <div className="form-row">
                  <div className="form-group"><label>Plate No. <span className="req">*</span></label><input value={vehicleForm.vehicleNumber} onChange={(e) => setVehicleForm((p) => ({ ...p, vehicleNumber: e.target.value }))} required /></div>
                  <div className="form-group"><label>Make <span className="req">*</span></label><input value={vehicleForm.make} onChange={(e) => setVehicleForm((p) => ({ ...p, make: e.target.value }))} required /></div>
                  <div className="form-group"><label>Model <span className="req">*</span></label><input value={vehicleForm.model} onChange={(e) => setVehicleForm((p) => ({ ...p, model: e.target.value }))} required /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Year</label><input type="number" value={vehicleForm.year} onChange={(e) => setVehicleForm((p) => ({ ...p, year: e.target.value }))} /></div>
                  <div className="form-group"><label>Color</label><input value={vehicleForm.color} onChange={(e) => setVehicleForm((p) => ({ ...p, color: e.target.value }))} /></div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Save Vehicle</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowVehicleForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {customer.vehicles.length === 0 ? (
            <div className="cp-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".25"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg>
              <p>No vehicles registered.</p>
            </div>
          ) : (
            <div className="mv-list">
              {customer.vehicles.map((v: VehicleDto) => (
                <div key={v.id} className="mv-vehicle-row">
                  {/* Thumbnail */}
                  <div className="mv-vehicle-thumb">
                    {v.photos?.[0]
                      ? <img src={`${API_BASE}${v.photos[0]}`} alt={v.vehicleNumber} />
                      : <div className="mv-vehicle-thumb-placeholder"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".3"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg></div>
                    }
                    {v.photos && v.photos.length > 1 && <span className="mv-photo-count">+{v.photos.length - 1}</span>}
                  </div>
                  {/* Info */}
                  <div className="mv-vehicle-info">
                    <div className="mv-vehicle-top">
                      <div>
                        <span className="mv-plate">{v.vehicleNumber}</span>
                        {v.year && <span className="mv-year">{v.year}</span>}
                      </div>
                      <div className="mv-vehicle-actions">
                        <button className="btn btn-delete btn-sm" onClick={() => handleDeleteVehicle(v.id)}>Remove</button>
                      </div>
                    </div>
                    <p className="mv-vehicle-name">{v.make} {v.model}{v.variant ? ` · ${v.variant}` : ""}</p>
                    <div className="mv-tags">
                      {v.color && <span className="mv-tag">{v.color}</span>}
                      {v.vehicleType && <span className="mv-tag">{v.vehicleType}</span>}
                      {v.fuelType && <span className="mv-tag">{v.fuelType}</span>}
                      {v.transmission && <span className="mv-tag">{v.transmission}</span>}
                      {v.driveType && <span className="mv-tag mv-tag--blue">{v.driveType}</span>}
                      {v.odometer && <span className="mv-tag">{v.odometer.toLocaleString()} km</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── APPOINTMENTS TAB ── */}
      {tab === "appointments" && (
        <div>
          {appointments.length === 0 ? (
            <div className="cp-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".25"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <p>No appointments found.</p>
            </div>
          ) : (
            <div className="cp-list">
              {upcoming.length > 0 && (
                <>
                  <p className="cp-list-section-label">Upcoming ({upcoming.length})</p>
                  {upcoming.map((a) => <AppointmentRow key={a.id} appt={a} />)}
                </>
              )}
              {past.length > 0 && (
                <>
                  <p className="cp-list-section-label" style={{ marginTop: 20 }}>Past ({past.length})</p>
                  {past.map((a) => <AppointmentRow key={a.id} appt={a} />)}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── ORDERS TAB ── */}
      {tab === "orders" && (
        <div>
          {customer.orders.length === 0 ? (
            <div className="cp-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".25"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              <p>No orders yet.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>Order #</th><th>Date</th><th>Status</th><th>Items</th></tr>
              </thead>
              <tbody>
                {customer.orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>{new Date(o.orderDate).toLocaleDateString()}</td>
                    <td><span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span></td>
                    <td>{o.itemCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

// ── Appointment row card ──────────────────────────────────────────────────────
function AppointmentRow({ appt: a }: { appt: AppointmentDto }) {
  const navigate = useNavigate();
  const d = new Date(a.appointmentDate);
  const services = a.serviceType.split(",").map((s) => s.trim());

  const STATUS_CLASS: Record<string, string> = {
    Pending: "badge-pending", Confirmed: "badge-confirmed",
    "In Progress": "badge-confirmed", "Waiting for Parts": "badge-pending",
    "Ready for Pickup": "badge-completed", Completed: "badge-completed",
    Cancelled: "badge-cancelled", "No Show": "badge-cancelled",
  };

  const PRIORITY_CLASS: Record<string, string> = {
    Normal: "", Urgent: "appt-priority--urgent",
    Emergency: "appt-priority--emergency", VIP: "appt-priority--vip",
  };

  return (
    <div
      className="cp-row cp-row--clickable"
      onClick={() => navigate(`/admin/appointments/${a.id}`)}
    >
      <div className="cp-row-left">
        <div className="cp-row-date">
          <span className="cp-row-day">{d.getDate()}</span>
          <span className="cp-row-month">{d.toLocaleString("default", { month: "short" })}</span>
        </div>
      </div>
      <div className="cp-row-body">
        <div className="cp-row-top">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="cp-row-title">{services[0]}{services.length > 1 ? ` +${services.length - 1}` : ""}</span>
            {a.appointmentTime && <span className="cp-row-time">{a.appointmentTime}</span>}
            {a.priority !== "Normal" && (
              <span className={`appt-priority-badge ${PRIORITY_CLASS[a.priority] ?? ""}`}>{a.priority}</span>
            )}
          </div>
          <div className="cp-row-actions">
            <span className={`badge ${STATUS_CLASS[a.status] ?? ""}`}>{a.status}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity=".4"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {a.vehicleNumber && <p className="cp-row-meta">Vehicle: {a.vehicleNumber}</p>}
          {a.estimatedDuration && <p className="cp-row-meta">Est. {a.estimatedDuration}</p>}
          {a.assignedTechnicianName && <p className="cp-row-meta">Tech: {a.assignedTechnicianName}</p>}
          {a.queueNumber && <p className="cp-row-meta">Queue #{a.queueNumber}</p>}
        </div>
        {a.specificComplaint && <p className="cp-row-notes">{a.specificComplaint}</p>}
      </div>
    </div>
  );
}
