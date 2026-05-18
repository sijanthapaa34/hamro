import { useState, useEffect, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { appointmentApi, vehicleApi } from "../../api/api";
import type { AvailableTechnicianDto } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import type { AppointmentDto, VehicleDto } from "../../types";

// ── Option lists ─────────────────────────────────────────────────────────────
const SERVICE_TYPES = [
  "Oil Change", "Brake Service", "Tire Rotation", "Engine Tune-Up",
  "Battery Replacement", "AC Service / Repair", "General Inspection",
  "Wheel Alignment", "Suspension Check", "Transmission Service",
  "Engine Diagnostics", "Exhaust Repair", "Clutch Replacement", "Other",
];

const DURATIONS = ["30 mins", "1 hr", "1.5 hrs", "2 hrs", "3 hrs", "4 hrs", "Half day", "Full day"];

const SERVICE_BAYS = ["Bay 1", "Bay 2", "Bay 3", "Bay 4", "Bay 5"];

const PRIORITIES = ["Normal", "Urgent", "Emergency", "VIP"];

const FUEL_LEVELS = ["Full", "3/4", "1/2", "1/4", "Empty"];

const WARNING_LIGHTS = [
  "Check Engine", "Oil Pressure", "Battery", "Temperature",
  "Brake Warning", "ABS", "Airbag / SRS", "Traction Control",
  "Tire Pressure (TPMS)", "Service Due",
];

const INSPECTION_AREAS = [
  "Engine", "Brakes", "Tires", "Suspension", "Exhaust",
  "Electrical", "AC / Heating", "Transmission", "Fuel System", "Body / Frame",
];

const CONTACT_METHODS = ["Phone Call", "SMS", "Email", "WhatsApp"];

const PAYMENT_METHODS = ["Cash", "Card", "eSewa", "Bank Transfer", "Insurance"];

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

// ── Multi-select chip component ───────────────────────────────────────────────
function MultiSelect({
  options, value, onChange, placeholder,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const toggle = (opt: string) =>
    onChange(value.includes(opt) ? value.filter((x) => x !== opt) : [...value, opt]);
  return (
    <div className="appt-chips">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          className={`appt-chip${value.includes(opt) ? " appt-chip--on" : ""}`}
          onClick={() => toggle(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

// ── Toggle switch ─────────────────────────────────────────────────────────────
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="appt-toggle">
      <span className="appt-toggle-label">{label}</span>
      <button
        type="button"
        className={`appt-toggle-btn${value ? " appt-toggle-btn--on" : ""}`}
        onClick={() => onChange(!value)}
        role="switch"
        aria-checked={value}
      >
        <span className="appt-toggle-thumb" />
      </button>
    </label>
  );
}

// ── Empty form ────────────────────────────────────────────────────────────────
const emptyForm = {
  appointmentDate: "",
  appointmentTime: "",
  estimatedDuration: "",
  assignedTechnicianId: "",
  serviceTypes: [] as string[],
  specificComplaint: "",
  warningLights: [] as string[],
  hasNoiseVibration: false,
  isBreakdownEmergency: false,
  inspectionAreas: [] as string[],
  dropOff: "",
  collection: "",
  pickupAddress: "",
  deliveryAddress: "",
  preferredPickupTime: "",
  paymentMethodPreference: "",
  preferredContactMethod: "",
  currentOdometer: "",
  fuelLevel: "",
  vehicleId: "",
  notes: "",
};
type FormState = typeof emptyForm;

// ── Duration auto-suggest based on services ───────────────────────────────────
const DURATION_MAP: Record<string, string> = {
  "Oil Change": "30 mins",
  "Tire Rotation": "30 mins",
  "Battery Replacement": "30 mins",
  "General Inspection": "1 hr",
  "Brake Service": "1.5 hrs",
  "Wheel Alignment": "1 hr",
  "AC Service / Repair": "2 hrs",
  "Engine Tune-Up": "2 hrs",
  "Engine Diagnostics": "2 hrs",
  "Transmission Service": "3 hrs",
  "Clutch Replacement": "4 hrs",
  "Suspension Check": "1.5 hrs",
};

function suggestDuration(services: string[]): string {
  if (services.length === 0) return "";
  const durations = services.map((s) => DURATION_MAP[s]).filter(Boolean);
  if (durations.length === 0) return "";
  // Pick the longest
  const order = ["30 mins", "1 hr", "1.5 hrs", "2 hrs", "3 hrs", "4 hrs", "Half day", "Full day"];
  return durations.reduce((a, b) => order.indexOf(b) > order.indexOf(a) ? b : a);
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Appointments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [availableTechnicians, setAvailableTechnicians] = useState<AvailableTechnicianDto[]>([]);
  const [techLoading, setTechLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const load = () => {
    if (user) appointmentApi.byCustomer(user.id).then((d) => setAppointments(d as AppointmentDto[]));
  };

  useEffect(() => {
    load();
    if (user) {
      vehicleApi.byCustomer(user.id).then((d) => setVehicles(d as VehicleDto[]));
    }
  }, [user]);

  useEffect(() => {
    if (!form.appointmentDate) {
      setAvailableTechnicians([]);
      return;
    }
    setTechLoading(true);
    setForm((p) => ({ ...p, assignedTechnicianId: "" }));
    appointmentApi
      .availableTechnicians(form.appointmentDate, form.appointmentTime || undefined)
      .then((d) => setAvailableTechnicians(d ?? []))
      .catch(() => setAvailableTechnicians([]))
      .finally(() => setTechLoading(false));
  }, [form.appointmentDate, form.appointmentTime]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const reset = () => { setForm(emptyForm); setShowForm(false); };

  // Auto-suggest duration when services change
  const handleServiceChange = (services: string[]) => {
    const suggested = suggestDuration(services);
    setForm((p) => ({
      ...p,
      serviceTypes: services,
      estimatedDuration: p.estimatedDuration || suggested ? suggested : p.estimatedDuration,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.serviceTypes.length === 0) { alert("Please select at least one service type."); return; }
    setSubmitting(true);
    try {
      const selectedVehicle = vehicles.find((v) => v.id === parseInt(form.vehicleId));
      const selectedTech = availableTechnicians.find((t) => t.id.toString() === form.assignedTechnicianId);
      await appointmentApi.create({
        appointmentDate: new Date(form.appointmentDate).toISOString(),
        appointmentTime: form.appointmentTime || null,
        estimatedDuration: form.estimatedDuration || null,
        serviceBay: null,
        assignedTechnicianId: form.assignedTechnicianId || null,
        assignedTechnicianName: selectedTech?.fullName ?? null,
        priority: "Normal",
        serviceType: form.serviceTypes.join(","),
        specificComplaint: form.specificComplaint || null,
        warningLights: form.warningLights.length ? form.warningLights.join(",") : null,
        hasNoiseVibration: form.hasNoiseVibration,
        isBreakdownEmergency: form.isBreakdownEmergency,
        inspectionAreas: form.inspectionAreas.length ? form.inspectionAreas.join(",") : null,
        waitingAtGarage: false,
        pickupRequired: form.dropOff === "Need Pickup",
        deliveryRequired: form.collection === "Need Delivery",
        pickupAddress: form.dropOff === "Need Pickup" ? (form.pickupAddress || null) : (form.collection === "Need Delivery" ? (form.deliveryAddress || null) : null),
        preferredPickupTime: form.preferredPickupTime || null,
        diagnosisFee: form.diagnosisFee ? parseFloat(form.diagnosisFee) : null,
        approvalThreshold: form.approvalThreshold ? parseFloat(form.approvalThreshold) : null,
        paymentMethodPreference: form.paymentMethodPreference || null,
        preferredContactMethod: form.preferredContactMethod || null,
        currentOdometer: form.currentOdometer ? parseInt(form.currentOdometer) : (selectedVehicle?.odometer ?? null),
        fuelLevel: form.fuelLevel || null,
        notes: form.notes || null,
        customerId: user!.id,
        vehicleId: form.vehicleId ? parseInt(form.vehicleId) : null,
      });
      reset();
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (!confirm("Cancel this appointment?")) return;
    const appt = appointments.find((a) => a.id === id)!;
    await appointmentApi.update(id, { ...appt, status: "Cancelled", serviceType: appt.serviceType, appointmentDate: appt.appointmentDate });
    load();
  };

  const upcoming = appointments.filter((a) => !["Cancelled", "Completed", "No Show"].includes(a.status));
  const past = appointments.filter((a) => ["Cancelled", "Completed", "No Show"].includes(a.status));

  const selectedVehicle = vehicles.find((v) => v.id === parseInt(form.vehicleId));

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Appointments</h1>
          <p className="cp-page-sub">{appointments.length} total · {upcoming.length} upcoming</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Book Appointment
          </button>
        )}
      </div>

      {/* ── Booking form ── */}
      {showForm && (
        <div className="cp-form-card" style={{ marginBottom: 24 }}>
          <div className="cp-form-header">
            <h2>Book Service Appointment</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* ── Section 1: Vehicle ── */}
            <div className="appt-section">
              <div className="appt-section-title">
                <span className="mv-section-num">1</span> Vehicle &amp; Contact
              </div>
              <div className="mv-grid-3">
                <div className="form-group">
                  <label>Vehicle</label>
                  <select value={form.vehicleId} onChange={(e) => set("vehicleId", e.target.value)}>
                    <option value="">Select vehicle (optional)</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.vehicleNumber} — {v.make} {v.model}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Current Odometer (km)</label>
                  <input
                    type="number" min={0}
                    value={form.currentOdometer}
                    onChange={(e) => set("currentOdometer", e.target.value)}
                    placeholder={selectedVehicle?.odometer ? `Last: ${selectedVehicle.odometer.toLocaleString()} km` : "e.g. 45000"}
                  />
                </div>
                <div className="form-group">
                  <label>Fuel Level</label>
                  <select value={form.fuelLevel} onChange={(e) => set("fuelLevel", e.target.value)}>
                    <option value="">Select…</option>
                    {FUEL_LEVELS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              {selectedVehicle?.vinNumber && (
                <p className="appt-autofill-note">VIN: {selectedVehicle.vinNumber}</p>
              )}
              <div className="mv-grid-3" style={{ marginTop: 10 }}>
                <div className="form-group">
                  <label>Preferred Contact Method</label>
                  <select value={form.preferredContactMethod} onChange={(e) => set("preferredContactMethod", e.target.value)}>
                    <option value="">Select…</option>
                    {CONTACT_METHODS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* ── Section 2: Scheduling ── */}
            <div className="appt-section">
              <div className="appt-section-title">
                <span className="mv-section-num">2</span> Appointment Scheduling
              </div>
              <div className="mv-grid-3">
                <div className="form-group">
                  <label>Date <span className="req">*</span></label>
                  <input type="date" value={form.appointmentDate} onChange={(e) => set("appointmentDate", e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Preferred Time</label>
                  <input type="time" value={form.appointmentTime} onChange={(e) => set("appointmentTime", e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Est. Duration</label>
                  <input
                    readOnly
                    value={form.estimatedDuration || "Select services first"}
                    className="appt-readonly-input"
                    tabIndex={-1}
                  />
                  {form.estimatedDuration && (
                    <p className="appt-autofill-note">Auto-calculated based on selected services</p>
                  )}
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 12 }}>
                <label>
                  Preferred Technician
                  {form.appointmentDate && (
                    <span className="appt-hint" style={{ marginLeft: 6 }}>
                      {techLoading
                        ? "Checking availability…"
                        : availableTechnicians.length === 0
                        ? "— no technicians available at this slot"
                        : `${availableTechnicians.length} available`}
                    </span>
                  )}
                  {!form.appointmentDate && (
                    <span className="appt-hint" style={{ marginLeft: 6 }}>— pick a date first</span>
                  )}
                </label>
                <select
                  value={form.assignedTechnicianId}
                  onChange={(e) => set("assignedTechnicianId", e.target.value)}
                  disabled={!form.appointmentDate || techLoading || availableTechnicians.length === 0}
                >
                  <option value="">
                    {!form.appointmentDate
                      ? "Select a date to see available technicians"
                      : techLoading
                      ? "Loading…"
                      : availableTechnicians.length === 0
                      ? "No technicians available at this slot"
                      : "Auto-assign (least busy)"}
                  </option>
                  {availableTechnicians.map((t) => (
                    <option key={t.id} value={t.id.toString()}>
                      {t.fullName} · {t.appointmentsOnDate > 0 ? `${t.appointmentsOnDate} appt${t.appointmentsOnDate > 1 ? "s" : ""} today` : "Free today"}
                    </option>
                  ))}
                </select>
                {form.assignedTechnicianId && (
                  <p className="appt-autofill-note">
                    ✓ {availableTechnicians.find((t) => t.id.toString() === form.assignedTechnicianId)?.fullName} will be assigned
                  </p>
                )}
                {form.appointmentDate && !form.assignedTechnicianId && availableTechnicians.length > 0 && (
                  <p className="appt-autofill-note">Leave on auto-assign and we'll pick the least-busy technician for you.</p>
                )}
              </div>
            </div>

            {/* ── Section 3: Service Request ── */}
            <div className="appt-section">
              <div className="appt-section-title">
                <span className="mv-section-num">3</span> Service Request
              </div>
              <div className="form-group">
                <label>Service Type <span className="req">*</span> <span className="appt-hint">(select all that apply)</span></label>
                <MultiSelect options={SERVICE_TYPES} value={form.serviceTypes} onChange={handleServiceChange} />
              </div>
              <div className="form-group" style={{ marginTop: 12 }}>
                <label>Specific Complaint / Description</label>
                <textarea
                  value={form.specificComplaint}
                  onChange={(e) => set("specificComplaint", e.target.value)}
                  rows={3}
                  placeholder="Describe the issue in detail — when it started, under what conditions, etc."
                />
              </div>
              <div className="form-group" style={{ marginTop: 12 }}>
                <label>Warning Lights On</label>
                <MultiSelect options={WARNING_LIGHTS} value={form.warningLights} onChange={(v) => set("warningLights", v)} />
              </div>
              <div className="form-group" style={{ marginTop: 12 }}>
                <label>Other Issues <span className="appt-hint">(select if applicable)</span></label>
                <div className="appt-chips">
                  {(["Noise / Vibration", "Breakdown / Emergency"] as const).map((opt) => {
                    const active = opt === "Noise / Vibration" ? form.hasNoiseVibration : form.isBreakdownEmergency;
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`appt-chip${active ? " appt-chip--on" : ""}`}
                        onClick={() => {
                          if (opt === "Noise / Vibration") setForm((p) => ({ ...p, hasNoiseVibration: !p.hasNoiseVibration }));
                          else setForm((p) => ({ ...p, isBreakdownEmergency: !p.isBreakdownEmergency }));
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="form-group" style={{ marginTop: 12 }}>
                <label>Requested Inspection Areas</label>
                <MultiSelect options={INSPECTION_AREAS} value={form.inspectionAreas} onChange={(v) => set("inspectionAreas", v)} />
              </div>
            </div>

            {/* ── Section 4: Logistics ── */}
            <div className="appt-section">
              <div className="appt-section-title">
                <span className="mv-section-num">4</span> Drop-off &amp; Collection
              </div>

              {/* Drop-off row */}
              <div className="form-group">
                <label>How will the vehicle be dropped off? <span className="appt-hint">(select one)</span></label>
                <div className="appt-chips">
                  {(["Customer Brings", "Need Pickup"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`appt-chip${form.dropOff === opt ? " appt-chip--on" : ""}`}
                      onClick={() => set("dropOff", form.dropOff === opt ? "" : opt)}
                    >
                      {opt === "Customer Brings" ? "Customer Brings (Self Drop-off)" : "Need Pickup (Garage Collects)"}
                    </button>
                  ))}
                </div>
              </div>
              {form.dropOff === "Need Pickup" && (
                <div className="mv-grid-3" style={{ marginTop: 10 }}>
                  <div className="form-group" style={{ gridColumn: "span 2" }}>
                    <label>Pickup Address <span className="req">*</span></label>
                    <input value={form.pickupAddress} onChange={(e) => set("pickupAddress", e.target.value)} placeholder="Address for garage to collect vehicle" required />
                  </div>
                  <div className="form-group">
                    <label>Preferred Pickup Time</label>
                    <input type="time" value={form.preferredPickupTime} onChange={(e) => set("preferredPickupTime", e.target.value)} />
                  </div>
                </div>
              )}

              {/* Collection row */}
              <div className="form-group" style={{ marginTop: 14 }}>
                <label>How will the vehicle be collected after service? <span className="appt-hint">(select one)</span></label>
                <div className="appt-chips">
                  {(["Customer Takes", "Need Delivery"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`appt-chip${form.collection === opt ? " appt-chip--on" : ""}`}
                      onClick={() => set("collection", form.collection === opt ? "" : opt)}
                    >
                      {opt === "Customer Takes" ? "Customer Takes (Self Pickup)" : "Need Delivery (Garage Delivers)"}
                    </button>
                  ))}
                </div>
              </div>
              {form.collection === "Need Delivery" && (
                <div className="mv-grid-3" style={{ marginTop: 10 }}>
                  <div className="form-group" style={{ gridColumn: "span 2" }}>
                    <label>Delivery Address <span className="req">*</span></label>
                    <input value={form.deliveryAddress} onChange={(e) => set("deliveryAddress", e.target.value)} placeholder="Address for garage to deliver vehicle" required />
                  </div>
                </div>
              )}
            </div>

            {/* ── Section 5: Payment Preference ── */}
            <div className="appt-section">
              <div className="appt-section-title">
                <span className="mv-section-num">5</span> Payment Preference
              </div>
              <div className="appt-info-note">
                Fees and final cost will be calculated by the garage after the service is completed. You will receive an invoice.
              </div>
              <div className="mv-grid-3" style={{ marginTop: 12 }}>
                <div className="form-group">
                  <label>Payment Method Preference</label>
                  <select value={form.paymentMethodPreference} onChange={(e) => set("paymentMethodPreference", e.target.value)}>
                    <option value="">Select…</option>
                    {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* ── Section 6: Notes ── */}
            <div className="appt-section" style={{ borderBottom: "none" }}>
              <div className="appt-section-title">
                <span className="mv-section-num">6</span> Additional Notes
              </div>
              <div className="form-group">
                <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} placeholder="Any other information for the garage…" />
              </div>
            </div>

            <div className="cp-form-footer" style={{ padding: "14px 20px", borderTop: "1px solid var(--border)", background: "var(--bg)" }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Booking…" : "Confirm Booking"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Appointment list ── */}
      {appointments.length === 0 && !showForm ? (
        <div className="cp-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <p>No appointments booked yet.</p>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>Book your first appointment</button>
        </div>
      ) : (
        <div className="cp-list">
          {upcoming.length > 0 && (
            <>
              <p className="cp-list-section-label">Upcoming</p>
              {upcoming.map((a) => (
                <AppointmentRow key={a.id} appt={a} onCancel={handleCancel} onClick={() => navigate(`/appointments/${a.id}`)} />
              ))}
            </>
          )}
          {past.length > 0 && (
            <>
              <p className="cp-list-section-label" style={{ marginTop: 20 }}>Past</p>
              {past.map((a) => (
                <AppointmentRow key={a.id} appt={a} onCancel={handleCancel} onClick={() => navigate(`/appointments/${a.id}`)} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Appointment row ───────────────────────────────────────────────────────────
function AppointmentRow({ appt: a, onCancel, onClick }: {
  appt: AppointmentDto;
  onCancel: (id: number) => void;
  onClick: () => void;
}) {
  const d = new Date(a.appointmentDate);
  const services = a.serviceType.split(",").map((s) => s.trim());

  return (
    <div className="cp-row cp-row--clickable" onClick={onClick}>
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
          <div className="cp-row-actions" onClick={(e) => e.stopPropagation()}>
            <span className={`badge ${STATUS_CLASS[a.status] ?? ""}`}>{a.status}</span>
            {a.status === "Pending" && (
              <button className="btn btn-delete btn-sm" onClick={() => onCancel(a.id)}>Cancel</button>
            )}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity=".4"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {a.vehicleNumber && <p className="cp-row-meta">Vehicle: {a.vehicleNumber}</p>}
          {a.estimatedDuration && <p className="cp-row-meta">Est. {a.estimatedDuration}</p>}
          {a.assignedTechnicianName && <p className="cp-row-meta">Tech: {a.assignedTechnicianName}</p>}
          {a.queueNumber && <p className="cp-row-meta">Queue #{a.queueNumber}</p>}
        </div>
        {a.notes && <p className="cp-row-notes">{a.notes}</p>}
      </div>
    </div>
  );
}
