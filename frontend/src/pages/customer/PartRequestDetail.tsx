import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { partRequestApi } from "../../api/api";
import type { PartRequestDto } from "../../types";

const API_BASE = "http://localhost:5033";

const STATUS_CLASS: Record<string, string> = {
  Submitted: "badge-pending", Reviewing: "badge-confirmed",
  "Part Available": "badge-completed", Ordered: "badge-confirmed",
  "Ready for Pickup": "badge-completed", "Installation Scheduled": "badge-confirmed",
  Completed: "badge-completed", Unavailable: "badge-credit",
};

const STATUS_STEPS = ["Submitted", "Reviewing", "Part Available", "Ordered", "Ready for Pickup", "Completed"];

function Row({ label, value }: { label: string; value?: string | number | boolean | null }) {
  if (value === null || value === undefined || value === "" || value === false) return null;
  return (
    <div className="vd-detail-row">
      <span className="vd-detail-label">{label}</span>
      <span className="vd-detail-value">{value === true ? "Yes" : String(value)}</span>
    </div>
  );
}

export default function PartRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [req, setReq] = useState<PartRequestDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    partRequestApi.getById(Number(id))
      .then((d) => setReq(d as PartRequestDto))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">Loading…</div>;
  if (!req) return <div className="loading">Request not found.</div>;

  const stepIndex = STATUS_STEPS.indexOf(req.status);

  return (
    <div className="vd-page">
      <div className="vd-topbar">
        <button className="vd-back-btn" onClick={() => navigate("/part-requests")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          Part Requests
        </button>
      </div>

      {/* Hero */}
      <div className="od-hero">
        <div className="od-hero-info">
          <div className="od-hero-top">
            <div>
              <h1 className="od-order-num">{req.partName}</h1>
              <p className="od-order-date">
                {req.partCategory && <>{req.partCategory} · </>}
                Submitted {new Date(req.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
            <span className={`badge ${STATUS_CLASS[req.status] ?? ""}`} style={{ fontSize: ".82rem", padding: "4px 12px" }}>
              {req.status}
            </span>
          </div>

          {/* Progress */}
          {!["Unavailable"].includes(req.status) && (
            <div className="od-progress" style={{ marginTop: 16 }}>
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className={`od-step${i <= stepIndex ? " od-step--done" : ""}`}>
                  <div className="od-step-dot" />
                  {i < STATUS_STEPS.length - 1 && <div className="od-step-line" />}
                  <span className="od-step-label">{step}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="od-body">
        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="vd-specs-card">
            <h2 className="vd-card-title">Part Details</h2>
            <div className="vd-spec-section">
              <Row label="Part Name" value={req.partName} />
              <Row label="Category" value={req.partCategory} />
              <Row label="Preferred Brand" value={req.preferredBrand} />
              <Row label="Quantity" value={req.quantity} />
              <Row label="Urgency" value={req.urgency} />
            </div>
          </div>

          <div className="vd-specs-card">
            <h2 className="vd-card-title">Vehicle</h2>
            <div className="vd-spec-section">
              <Row label="Plate Number" value={req.vehicleNumber || req.plateNumber} />
              <Row label="Make" value={req.vehicleMake} />
              <Row label="Model" value={req.vehicleModel} />
              <Row label="Year" value={req.vehicleYear} />
            </div>
          </div>
        </div>

        {/* Right */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="vd-specs-card">
            <h2 className="vd-card-title">Preferences</h2>
            <div className="vd-spec-section">
              <Row label="Installation Needed" value={req.needsInstallation} />
              <Row label="Fulfillment" value={req.fulfillmentMethod} />
              <Row label="Preferred Date" value={req.preferredAppointmentDate ? new Date(req.preferredAppointmentDate).toLocaleDateString() : null} />
            </div>
          </div>

          {req.description && (
            <div className="vd-specs-card">
              <h2 className="vd-card-title">Problem Description</h2>
              <p style={{ fontSize: ".84rem", color: "var(--text)", lineHeight: 1.6 }}>{req.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Photos */}
      {req.photos && req.photos.length > 0 && (
        <div className="vd-specs-card" style={{ marginTop: 16 }}>
          <h2 className="vd-card-title">Photos</h2>
          <div className="vd-photo-grid">
            {req.photos.map((p) => (
              <div key={p} className="vd-photo-thumb" onClick={() => setLightbox(p)}>
                <img src={`${API_BASE}${p}`} alt="" />
              </div>
            ))}
          </div>
        </div>
      )}

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={`${API_BASE}${lightbox}`} alt="full" />
          <button className="lightbox-close" onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
