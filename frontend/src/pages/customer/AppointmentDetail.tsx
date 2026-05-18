import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { appointmentApi } from "../../api/api";
import type { AppointmentDto } from "../../types";

const STATUS_CLASS: Record<string, string> = {
  Pending: "badge-pending", Confirmed: "badge-confirmed",
  "In Progress": "badge-confirmed", "Waiting for Parts": "badge-pending",
  "Ready for Pickup": "badge-completed", Completed: "badge-completed",
  Cancelled: "badge-cancelled", "No Show": "badge-cancelled",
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

export default function AppointmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [appt, setAppt] = useState<AppointmentDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentApi.getById(Number(id))
      .then((d) => setAppt(d as AppointmentDto))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">Loading…</div>;
  if (!appt) return <div className="loading">Appointment not found.</div>;

  const d = new Date(appt.appointmentDate);
  const services = appt.serviceType.split(",").map((s) => s.trim());

  return (
    <div className="vd-page">
      <div className="vd-topbar">
        <button className="vd-back-btn" onClick={() => navigate("/appointments")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          Appointments
        </button>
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
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <span className={`badge ${STATUS_CLASS[appt.status] ?? ""}`} style={{ fontSize: ".82rem", padding: "4px 12px" }}>{appt.status}</span>
              {appt.priority !== "Normal" && (
                <span className={`appt-priority-badge appt-priority--${appt.priority.toLowerCase()}`}>{appt.priority}</span>
              )}
            </div>
          </div>
          {appt.queueNumber && (
            <p style={{ fontSize: ".8rem", color: "var(--muted)" }}>Queue Number: <strong>#{appt.queueNumber}</strong></p>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="od-body" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {/* Left col */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Service details */}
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

          {/* Scheduling */}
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
        </div>

        {/* Right col */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Vehicle */}
          <div className="vd-specs-card">
            <h2 className="vd-card-title">Vehicle</h2>
            <div className="vd-spec-section">
              <Row label="Plate Number" value={appt.vehicleNumber} />
              <Row label="VIN" value={appt.vehicleVin} />
              <Row label="Odometer" value={appt.currentOdometer != null ? `${appt.currentOdometer.toLocaleString()} km` : null} />
              <Row label="Fuel Level" value={appt.fuelLevel} />
            </div>
          </div>

          {/* Logistics */}
          <div className="vd-specs-card">
            <h2 className="vd-card-title">Logistics</h2>
            <div className="vd-spec-section">
              <Row label="Waiting at Garage" value={appt.waitingAtGarage} />
              <Row label="Pickup Required" value={appt.pickupRequired} />
              <Row label="Delivery Required" value={appt.deliveryRequired} />
              <Row label="Pickup Address" value={appt.pickupAddress} />
              <Row label="Preferred Pickup Time" value={appt.preferredPickupTime} />
            </div>
          </div>

          {/* Cost */}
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
          <h2 className="vd-card-title">Notes</h2>
          <p style={{ fontSize: ".84rem", color: "var(--text)", lineHeight: 1.6 }}>{appt.notes}</p>
        </div>
      )}
    </div>
  );
}
