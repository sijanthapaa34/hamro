import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { vehicleApi, uploadApi } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import type { VehicleDto } from "../../types";

const API_BASE = "http://localhost:5033";

const COLOR_MAP: Record<string, string> = {
  black: "#1a1a1a", white: "#f5f5f5", silver: "#c0c0c0", grey: "#808080",
  red: "#dc2626", blue: "#2563eb", green: "#16a34a", yellow: "#eab308",
  orange: "#ea580c", brown: "#92400e", beige: "#d4b896", gold: "#b7950b", purple: "#7c3aed",
};

function ColorDot({ color }: { color?: string }) {
  if (!color) return null;
  const bg = COLOR_MAP[color.toLowerCase()] ?? "#9ca3af";
  return (
    <span style={{
      display: "inline-block", width: 11, height: 11, borderRadius: "50%",
      background: bg, border: "1px solid rgba(0,0,0,.15)", marginRight: 5, verticalAlign: "middle",
    }} />
  );
}

function DetailRow({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div className="vd-detail-row">
      <span className="vd-detail-label">{label}</span>
      <span className="vd-detail-value">{value}</span>
    </div>
  );
}

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState<VehicleDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const v = await vehicleApi.getById(Number(id)) as VehicleDto;
      setVehicle(v);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleUpload = async (files: FileList) => {
    if (!vehicle) return;
    setUploading(true);
    await uploadApi.vehiclePhotos(vehicle.id, files);
    await load();
    setUploading(false);
  };

  const handleDeletePhoto = async (path: string) => {
    if (!vehicle) return;
    await uploadApi.deleteVehiclePhoto(vehicle.id, path);
    await load();
  };

  if (loading) return <div className="loading">Loading…</div>;
  if (!vehicle) return <div className="loading">Vehicle not found.</div>;

  const mainPhoto = vehicle.photos?.[0];

  return (
    <div className="vd-page">
      {/* ── Back + header ── */}
      <div className="vd-topbar">
        <button className="vd-back-btn" onClick={() => navigate("/my-vehicles")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          My Vehicles
        </button>
        <div className="vd-topbar-actions">
          <button className="btn btn-edit btn-sm" onClick={() => navigate("/my-vehicles", { state: { editId: vehicle.id } })}>
            Edit Vehicle
          </button>
        </div>
      </div>

      {/* ── Hero ── */}
      <div className="vd-hero">
        {/* Main photo */}
        <div className="vd-hero-photo" onClick={() => mainPhoto && setLightbox(mainPhoto)}>
          {mainPhoto ? (
            <img src={`${API_BASE}${mainPhoto}`} alt={vehicle.vehicleNumber} />
          ) : (
            <div className="vd-hero-placeholder">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".2">
                <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/>
                <rect x="9" y="11" width="14" height="10" rx="2"/>
                <circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              </svg>
              <p>No photo</p>
            </div>
          )}
        </div>

        {/* Hero info */}
        <div className="vd-hero-info">
          <div className="vd-plate-row">
            <h1 className="vd-plate">{vehicle.vehicleNumber}</h1>
            {vehicle.year && <span className="vd-year-badge">{vehicle.year}</span>}
          </div>
          <p className="vd-make-model">
            {vehicle.make} {vehicle.model}{vehicle.variant ? ` · ${vehicle.variant}` : ""}
          </p>
          <div className="vd-tags">
            {vehicle.color && (
              <span className="mv-tag"><ColorDot color={vehicle.color} />{vehicle.color}</span>
            )}
            {vehicle.vehicleType && <span className="mv-tag">{vehicle.vehicleType}</span>}
            {vehicle.fuelType && <span className="mv-tag">{vehicle.fuelType}</span>}
            {vehicle.transmission && <span className="mv-tag">{vehicle.transmission}</span>}
            {vehicle.driveType && <span className="mv-tag mv-tag--blue">{vehicle.driveType}</span>}
          </div>
        </div>
      </div>

      {/* ── Details grid ── */}
      <div className="vd-body">
        {/* Left: specs */}
        <div className="vd-specs-card">
          <h2 className="vd-card-title">Vehicle Specifications</h2>

          <div className="vd-spec-section">
            <h3 className="vd-spec-section-title">Identification</h3>
            <DetailRow label="Plate Number" value={vehicle.vehicleNumber} />
            <DetailRow label="VIN / Chassis" value={vehicle.vinNumber} />
            <DetailRow label="Engine Number" value={vehicle.engineNumber} />
            <DetailRow label="Body Number" value={vehicle.bodyNumber} />
          </div>

          <div className="vd-spec-section">
            <h3 className="vd-spec-section-title">Make &amp; Model</h3>
            <DetailRow label="Make" value={vehicle.make} />
            <DetailRow label="Model" value={vehicle.model} />
            <DetailRow label="Variant / Trim" value={vehicle.variant} />
            <DetailRow label="Year" value={vehicle.year} />
          </div>

          <div className="vd-spec-section">
            <h3 className="vd-spec-section-title">Technical</h3>
            <DetailRow label="Fuel Type" value={vehicle.fuelType} />
            <DetailRow label="Transmission" value={vehicle.transmission} />
            <DetailRow label="Drive Type" value={vehicle.driveType} />
            <DetailRow label="Vehicle Type" value={vehicle.vehicleType} />
            <DetailRow label="Color" value={vehicle.color} />
            <DetailRow label="Odometer" value={vehicle.odometer != null ? `${vehicle.odometer.toLocaleString()} km` : null} />
          </div>
        </div>

        {/* Right: photos */}
        <div className="vd-photos-card">
          <div className="vd-photos-header">
            <h2 className="vd-card-title">Photos</h2>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => photoInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading…" : "+ Add Photos"}
            </button>
          </div>

          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            style={{ display: "none" }}
            onChange={async (e) => {
              if (e.target.files?.length) {
                await handleUpload(e.target.files);
                e.target.value = "";
              }
            }}
          />

          {vehicle.photos && vehicle.photos.length > 0 ? (
            <div className="vd-photo-grid">
              {vehicle.photos.map((p) => (
                <div key={p} className="vd-photo-thumb">
                  <img src={`${API_BASE}${p}`} alt="" onClick={() => setLightbox(p)} />
                  <button className="mv-photo-del" onClick={() => handleDeletePhoto(p)} title="Remove">✕</button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mv-photo-empty">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".3">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <p>No photos yet. Add some to help identify your vehicle.</p>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={`${API_BASE}${lightbox}`} alt="full" />
          <button className="lightbox-close" onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
