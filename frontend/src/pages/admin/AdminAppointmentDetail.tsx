import { useState, useEffect, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { appointmentApi, staffApi } from "../../api/api";
import type { AppointmentDto, StaffDto } from "../../types";

const STATUS_OPTIONS = ["Pending", "Confirmed", "In Progress", "Waiting for Parts", "Ready for Pickup", "Completed", "Cancelled", "No Show"];
const PRIORITY_OPTIONS = ["Normal", "Urgent", "Emergency", "VIP"];

const STATUS_CLASS: Record<string, string> = {
  Pending: "badge-pending",
  Confirmed: "badge-confirmed",
  "In Progress": "badge-confirmed",
  "Waiting for Parts": "badge-pending",
  "Ready for Pickup": "badge-completed",
  Completed: "badge-completed",
  Cancelled: "badge-cancelled",
  "No Show": "badge-cancelled",
};

const PRIORITY_CLASS: Record<string, string> = {
  Normal: "", Urgent: "appt-priority--urgent",
  Emergency: "appt-priority--emergency", VIP: "appt-priority--vip",
};

function Row({ label, value }: { label: string; value?: string | number | boolean | null }) {
  if (value === null || value === undefined || value === "" || value === false) return null;
  return (
    <div className="vd-detail-row">
      <span className="vd-detail-label">{label}</span>
      <span className="vd-detail-value">{value === true ? "Yes" : String(value)}</span>
    </div>
  );
}

function ChipList({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  const items = value.split(",").map((s) => s.trim()).filter(Boolean);
  if (items.length === 0) return null;
  return (
    <div className="vd-detail-row" style={{ alignItems: "flex-start" }}>
      <span className="vd-detail-label">{label}</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "flex-end" }}>
        {items.map((item) => (
          <span key={item} className="mv-tag" style={{ fontSize: ".72rem" }}>{item}</span>
        ))}
      </div>
    </div>
  );
}

export default function AdminAppointmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [appt, setAppt] = useState<AppointmentDto | null>(null);
  const [staff, setStaff] = useState<StaffDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const [editForm, setEditForm] = useState({
    status: "", priority: "", serviceBay: "",
    assignedTechnicianId: "", assignedTechnicianName: "",
    estimatedCost: "", diagnosisFee: "", approvalThreshold: "",
    internalNotes: "", partsRequired: "",
  });

  const load = () =>
    appointmentApi.getById(Number(id))
      .then((d) => {
        const a = d as AppointmentDto;
        setAppt(a);
        setEditForm({
          status: a.status,
          priority: a.priority,
          serviceBay: a.serviceBay ?? "",
          assignedTechnicianId: a.assignedTechnicianId ?? "",
          assignedTechnicianName: a.assignedTechnicianName ?? "",
          estimatedCost: a.estimatedCost != null ? String(a.estimatedCost) : "",
          diagnosisFee: a.diagnosisFee != null ? String(a.diagnosisFee) : "",
          approvalThreshold: a.approvalThreshold != null ? String(a.approvalThreshold) : "",
          internalNotes: a.internalNotes ?? "",
          partsRequired: a.partsRequired ?? "",
        });
      })
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    staffApi.getAll().then((d) => setStaff((d as StaffDto[]).filter((s) => s.isActive)));
  }, [id]);

  const setEf = (k: string, v: string) => setEditForm((p) => ({ ...p, [k]: v }));

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!appt) return;
    setSaving(true);
    await appointmentApi.update(appt.id, {
      ...appt,
      status: editForm.status,
      priority: editForm.priority,
      serviceBay: editForm.serviceBay || null,
      assignedTechnicianId: editForm.assignedTechnicianId || null,
      assignedTechnicianName: editForm.assignedTechnicianName || null,
      estimatedCost: editForm.estimatedCost ? parseFloat(editForm.estimatedCost) : null,
      diagnosisFee: editForm.diagnosisFee ? parseFloat(editForm.diagnosisFee) : null,
      approvalThreshold: editForm.approvalThreshold ? parseFloat(editForm.approvalThreshold) : null,
      internalNotes: editForm.internalNotes || null,
      partsRequired: editForm.partsRequired || null,
    });
    setSaving(false);
    setShowEdit(false);
    load();
  };

  const handleDelete = async () => {
    if (!appt || !confirm("Delete this appointment permanently?")) return;
    await appointmentApi.delete(appt.id);
    navigate("/admin/appointments");
  };

  if (loading) return <div className="loading">Loading…</div>;
  if (!appt) return <div className="loading">Appointment not found.</div>;

  const d = new Date(appt.appointmentDate);
  const services = appt.serviceType.split(",").map((s) => s.trim());

  return (
    <div className="vd-page">
      {/* Top bar */}
      <div className="vd-topbar">
        <button className="vd-back-btn" onClick={() => navigate("/admin/appointments")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          All Appointments
        </button>
        <div className="vd-topbar-actions">
          <button className="btn btn-edit btn-sm" onClick={() => setShowEdit((v) => !v)}>
            {showEdit ? "Cancel Edit" : "Edit"}
          </button>
          <button className="btn btn-delete btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      {/* Hero */}
      <div className="od-hero">
        <div className="od-hero-info">
          <div className="od-hero-top">
            <div>
              <h1 className="od-order-num">
                {services[0]}{services.length > 1 ? ` + ${services.length - 1} more` : ""}
              </h1>
              <p className="od-order-date">
                {d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                {appt.appointmentTime && ` at ${appt.appointmentTime}`}
              </p>
              {appt.queueNumber && (
                <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 4 }}>Queue #{appt.queueNumber}</p>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <span className={`badge ${STATUS_CLASS[appt.status] ?? ""}`} style={{ fontSize: ".82rem", padding: "4px 12px" }}>
                {appt.status}
              </span>
              {appt.priority !== "Normal" && (
                <span className={`appt-priority-badge ${PRIORITY_CLASS[appt.priority] ?? ""}`}>{appt.priority}</span>
              )}
            </div>
          </div>

          {/* Customer strip */}
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", padding: "10px 14px", background: "var(--bg)", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontSize: ".82rem" }}>
            <div><strong>Customer:</strong> {appt.customerName ?? "—"}</div>
            {appt.customerPhone && <div>{appt.customerPhone}</div>}
            {appt.customerEmail && <div>{appt.customerEmail}</div>}
            {appt.vehicleNumber && <div>Vehicle: {appt.vehicleNumber}</div>}
          </div>
        </div>
      </div>

      {/* Edit panel */}
      {showEdit && (
        <div className="cp-form-card" style={{ marginBottom: 20 }}>
          <div className="cp-form-header">
            <h2>Update Appointment</h2>
            <button className="mv-close-btn" onClick={() => setShowEdit(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <form onSubmit={handleSave} style={{ padding: "16px 20px" }}>
            <div className="form-row">
              <div className="form-group">
                <label>Status</label>
                <select value={editForm.status} onChange={(e) => setEf("status", e.target.value)}>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={editForm.priority} onChange={(e) => setEf("priority", e.target.value)}>
                  {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Service Bay</label>
                <input value={editForm.serviceBay} onChange={(e) => setEf("serviceBay", e.target.value)} placeholder="e.g. Bay 2" />
              </div>
            </div>
            <div className="form-group">
              <label>Assign Technician</label>
              <select
                value={editForm.assignedTechnicianId}
                onChange={(e) => {
                  const s = staff.find((x) => String(x.id) === e.target.value);
                  setEf("assignedTechnicianId", e.target.value);
                  setEf("assignedTechnicianName", s?.fullName ?? "");
                }}
              >
                <option value="">— Unassigned —</option>
                {staff.map((s) => <option key={s.id} value={String(s.id)}>{s.fullName}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Estimated Cost (£)</label>
                <input type="number" min={0} step="0.01" value={editForm.estimatedCost} onChange={(e) => setEf("estimatedCost", e.target.value)} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label>Diagnosis Fee (£)</label>
                <input type="number" min={0} step="0.01" value={editForm.diagnosisFee} onChange={(e) => setEf("diagnosisFee", e.target.value)} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label>Approval Threshold (£)</label>
                <input type="number" min={0} step="0.01" value={editForm.approvalThreshold} onChange={(e) => setEf("approvalThreshold", e.target.value)} placeholder="0.00" />
              </div>
            </div>
            <div className="form-group">
              <label>Parts Required</label>
              <input value={editForm.partsRequired} onChange={(e) => setEf("partsRequired", e.target.value)} placeholder="List parts needed..." />
            </div>
            <div className="form-group">
              <label>Internal Notes <span style={{ fontSize: ".72rem", color: "var(--muted)", fontWeight: 400 }}>(staff only)</span></label>
              <textarea
                value={editForm.internalNotes}
                onChange={(e) => setEf("internalNotes", e.target.value)}
                rows={3}
                placeholder="Notes visible only to staff..."
                style={{ resize: "vertical" }}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Detail body — 2 columns */}
      <div className="od-body" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="vd-specs-card">
            <h2 className="vd-card-title">Service Details</h2>
            <div className="vd-spec-section">
              <ChipList label="Services" value={appt.serviceType} />
              <Row label="Complaint" value={appt.specificComplaint} />
              <ChipList label="Warning Lights" value={appt.warningLights} />
              <Row label="Noise / Vibration" value={appt.hasNoiseVibration} />
              <Row label="Breakdown / Emergency" value={appt.isBreakdownEmergency} />
              <ChipList label="Inspection Areas" value={appt.inspectionAreas} />
            </div>
          </div>

          <div className="vd-specs-card">
            <h2 className="vd-card-title">Scheduling</h2>
            <div className="vd-spec-section">
              <Row label="Date" value={d.toLocaleDateString()} />
              <Row label="Time" value={appt.appointmentTime} />
              <Row label="Est. Duration" value={appt.estimatedDuration} />
              <Row label="Service Bay" value={appt.serviceBay} />
              <Row label="Technician" value={appt.assignedTechnicianName} />
              <Row label="Priority" value={appt.priority} />
            </div>
          </div>

          {/* Internal (staff-only) */}
          {(appt.internalNotes || appt.partsRequired) && (
            <div className="vd-specs-card" style={{ borderColor: "var(--warn-bg)" }}>
              <h2 className="vd-card-title" style={{ color: "var(--warn-tx)" }}>Internal (Staff Only)</h2>
              <div className="vd-spec-section">
                <Row label="Parts Required" value={appt.partsRequired} />
                <Row label="Internal Notes" value={appt.internalNotes} />
              </div>
            </div>
          )}
        </div>

        {/* Right */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="vd-specs-card">
            <h2 className="vd-card-title">Vehicle</h2>
            <div className="vd-spec-section">
              <Row label="Plate Number" value={appt.vehicleNumber} />
              <Row label="VIN" value={appt.vehicleVin} />
              <Row label="Odometer" value={appt.currentOdometer != null ? `${appt.currentOdometer.toLocaleString()} km` : null} />
              <Row label="Fuel Level" value={appt.fuelLevel} />
            </div>
          </div>

          <div className="vd-specs-card">
            <h2 className="vd-card-title">Logistics</h2>
            <div className="vd-spec-section">
              <Row label="Waiting at Garage" value={appt.waitingAtGarage} />
              <Row label="Pickup Required" value={appt.pickupRequired} />
              <Row label="Delivery Required" value={appt.deliveryRequired} />
              <Row label="Pickup / Delivery Address" value={appt.pickupAddress} />
              <Row label="Preferred Pickup Time" value={appt.preferredPickupTime} />
            </div>
          </div>

          <div className="vd-specs-card">
            <h2 className="vd-card-title">Cost &amp; Payment</h2>
            <div className="vd-spec-section">
              <Row label="Estimated Cost" value={appt.estimatedCost != null ? `£${appt.estimatedCost.toFixed(2)}` : null} />
              <Row label="Diagnosis Fee" value={appt.diagnosisFee != null ? `£${appt.diagnosisFee.toFixed(2)}` : null} />
              <Row label="Approval Above" value={appt.approvalThreshold != null ? `£${appt.approvalThreshold.toFixed(2)}` : null} />
              <Row label="Payment Method" value={appt.paymentMethodPreference} />
              <Row label="Contact Preference" value={appt.preferredContactMethod} />
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {appt.notes && (
        <div className="vd-specs-card" style={{ marginTop: 16 }}>
          <h2 className="vd-card-title">Customer Notes</h2>
          <p style={{ fontSize: ".84rem", color: "var(--text)", lineHeight: 1.6 }}>{appt.notes}</p>
        </div>
      )}
    </div>
  );
}
