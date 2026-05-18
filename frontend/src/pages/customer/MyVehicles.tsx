import { useState, useEffect, useRef, type FormEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { vehicleApi, uploadApi, catalogApi, type CatalogMake } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import type { VehicleDto } from "../../types";

const API_BASE = "http://localhost:5033";

// ── Static option lists (non-make/model) ─────────────────────────────────────
const VARIANTS = ["Base", "Standard", "Sport", "XLE", "XSE", "Limited", "Touring", "Premium", "Luxury", "RS", "GT", "SE", "LE", "EX", "LX", "Other"];
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);
const COLORS = ["Black", "White", "Silver", "Grey", "Red", "Blue", "Green", "Yellow", "Orange", "Brown", "Beige", "Gold", "Purple", "Custom"];
const VEHICLE_TYPES = ["Sedan", "SUV", "Hatchback", "Truck / Pickup", "Van / Minivan", "Coupe", "Convertible", "Wagon", "Crossover", "Bus", "Motorcycle", "Other"];
const FUEL_TYPES = ["Petrol", "Diesel", "Electric (EV)", "Hybrid", "Plug-in Hybrid (PHEV)", "LPG / CNG", "Other"];
const TRANSMISSIONS = ["Automatic", "Manual", "CVT", "Semi-Automatic", "Dual-Clutch (DCT)"];
const DRIVE_TYPES = ["FWD", "RWD", "AWD", "4WD"];

const emptyForm = {
  vehicleNumber: "", vinNumber: "", engineNumber: "",
  make: "", model: "", variant: "", year: "",
  color: "", customColor: "", vehicleType: "",
  fuelType: "", transmission: "", driveType: "",
  bodyNumber: "", odometer: "",
};
type FormState = typeof emptyForm;

// ── Color dot ────────────────────────────────────────────────────────────────
const COLOR_MAP: Record<string, string> = {
  black: "#1a1a1a", white: "#f5f5f5", silver: "#c0c0c0", grey: "#808080",
  red: "#dc2626", blue: "#2563eb", green: "#16a34a", yellow: "#eab308",
  orange: "#ea580c", brown: "#92400e", beige: "#d4b896", gold: "#b7950b", purple: "#7c3aed",
};
function ColorDot({ color }: { color?: string }) {
  if (!color) return null;
  const bg = COLOR_MAP[color.toLowerCase()] ?? "#9ca3af";
  return (
    <span
      style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: bg, border: "1px solid rgba(0,0,0,.15)", marginRight: 4, verticalAlign: "middle" }}
    />
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function MyVehicles() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [catalogMakes, setCatalogMakes] = useState<CatalogMake[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const [pendingVehicleId, setPendingVehicleId] = useState<number | null>(null);
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    if (user) vehicleApi.byCustomer(user.id).then((d) => setVehicles(d as VehicleDto[]));
  };

  useEffect(() => {
    load();
    catalogApi.getMakes().then((d) => setCatalogMakes(d));
  }, [user]);
  useEffect(() => {
    const state = location.state as { editId?: number } | null;
    if (state?.editId) {
      vehicleApi.getById(state.editId).then((v) => {
        handleEdit(v as VehicleDto);
        window.history.replaceState({}, "");
      });
    }
  }, [location.state]);

  const set = (k: keyof FormState, v: string) =>
    setForm((p) => ({ ...p, [k]: v, ...(k === "make" ? { model: "" } : {}) }));

  const reset = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
    setPendingVehicleId(null);
    setPendingPhotos([]);
  };

  const handleEdit = (v: VehicleDto) => {
    const isCustomColor = v.color && !COLORS.slice(0, -1).includes(v.color);
    setForm({
      vehicleNumber: v.vehicleNumber, vinNumber: v.vinNumber || "",
      engineNumber: v.engineNumber || "", make: v.make, model: v.model,
      variant: v.variant || "", year: v.year ? String(v.year) : "",
      color: isCustomColor ? "Custom" : (v.color || ""),
      customColor: isCustomColor ? (v.color || "") : "",
      vehicleType: v.vehicleType || "", fuelType: v.fuelType || "",
      transmission: v.transmission || "", driveType: v.driveType || "",
      bodyNumber: v.bodyNumber || "", odometer: v.odometer ? String(v.odometer) : "",
    });
    setEditId(v.id);
    setPendingVehicleId(v.id);
    setPendingPhotos(v.photos || []);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const resolvedColor = form.color === "Custom" ? form.customColor : form.color;
    const payload = {
      vehicleNumber: form.vehicleNumber, vinNumber: form.vinNumber || null,
      engineNumber: form.engineNumber || null, make: form.make, model: form.model,
      variant: form.variant || null, year: form.year ? parseInt(form.year) : null,
      color: resolvedColor || null, vehicleType: form.vehicleType || null,
      fuelType: form.fuelType || null, transmission: form.transmission || null,
      driveType: form.driveType || null, bodyNumber: form.bodyNumber || null,
      odometer: form.odometer ? parseInt(form.odometer) : null,
    };
    try {
      if (editId) {
        await vehicleApi.update(editId, payload);
        reset();
        load();
      } else {
        const created = await vehicleApi.create({ ...payload, customerId: user!.id }) as VehicleDto;
        // Stay on form to allow photo upload
        setPendingVehicleId(created.id);
        setPendingPhotos([]);
        setEditId(created.id);
        load();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhotoUpload = async (files: FileList) => {
    if (!pendingVehicleId) return;
    setUploading(true);
    await uploadApi.vehiclePhotos(pendingVehicleId, files);
    // Refresh photos for this vehicle
    const updated = await vehicleApi.byCustomer(user!.id) as VehicleDto[];
    const v = updated.find((x) => x.id === pendingVehicleId);
    setPendingPhotos(v?.photos || []);
    setVehicles(updated);
    setUploading(false);
  };

  const handlePhotoDelete = async (path: string) => {
    if (!pendingVehicleId) return;
    await uploadApi.deleteVehiclePhoto(pendingVehicleId, path);
    const updated = await vehicleApi.byCustomer(user!.id) as VehicleDto[];
    const v = updated.find((x) => x.id === pendingVehicleId);
    setPendingPhotos(v?.photos || []);
    setVehicles(updated);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this vehicle?")) return;
    await vehicleApi.delete(id);
    load();
  };

  const modelOptions = catalogMakes.find((m) => m.name === form.make)?.models ?? [];
  const isNewVehicleSaved = editId !== null && pendingVehicleId !== null;

  return (
    <div className="mv-page">
      {/* ── Page header ── */}
      <div className="mv-header">
        <div>
          <h1 className="mv-title">My Vehicles</h1>
          <p className="mv-subtitle">{vehicles.length} vehicle{vehicles.length !== 1 ? "s" : ""} registered</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true); }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Vehicle
          </button>
        )}
      </div>

      {/* ── Add / Edit form ── */}
      {showForm && (
        <div className="mv-form-card">
          <div className="mv-form-header">
            <h2>{editId && !isNewVehicleSaved ? "Edit Vehicle" : editId ? "Vehicle Details" : "Add New Vehicle"}</h2>
            <button className="mv-close-btn" onClick={reset} title="Close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          {/* Show form fields only if not yet saved as new */}
          {!(isNewVehicleSaved && !editId) && (
            <form onSubmit={handleSubmit} className="mv-form">
              {/* Identification */}
              <div className="mv-form-section">
                <h3 className="mv-form-section-title">
                  <span className="mv-section-num">1</span> Identification
                </h3>
                <div className="mv-grid-3">
                  <div className="form-group">
                    <label>Plate Number <span className="req">*</span></label>
                    <input value={form.vehicleNumber} onChange={(e) => set("vehicleNumber", e.target.value)} placeholder="e.g. BA 1 PA 2345" required />
                  </div>
                  <div className="form-group">
                    <label>VIN / Chassis Number</label>
                    <input value={form.vinNumber} onChange={(e) => set("vinNumber", e.target.value)} placeholder="17-character VIN" />
                  </div>
                  <div className="form-group">
                    <label>Engine Number</label>
                    <input value={form.engineNumber} onChange={(e) => set("engineNumber", e.target.value)} placeholder="Engine serial" />
                  </div>
                </div>
              </div>

              {/* Make & Model */}
              <div className="mv-form-section">
                <h3 className="mv-form-section-title">
                  <span className="mv-section-num">2</span> Make &amp; Model
                </h3>
                <div className="mv-grid-4">
                  <div className="form-group">
                    <label>Make <span className="req">*</span></label>
                    <select value={form.make} onChange={(e) => set("make", e.target.value)} required>
                      <option value="">Select make…</option>
                      {catalogMakes.length === 0
                        ? <option disabled>No makes registered yet</option>
                        : catalogMakes.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)
                      }
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Model <span className="req">*</span></label>
                    {modelOptions.length > 0 ? (
                      <select value={form.model} onChange={(e) => set("model", e.target.value)} required>
                        <option value="">Select model…</option>
                        {modelOptions.map((m) => <option key={m} value={m}>{m}</option>)}
                        <option value="Other">Other</option>
                      </select>
                    ) : (
                      <input value={form.model} onChange={(e) => set("model", e.target.value)} placeholder={form.make ? "Enter model" : "Select make first"} required />
                    )}
                  </div>
                  <div className="form-group">
                    <label>Variant / Trim</label>
                    <select value={form.variant} onChange={(e) => set("variant", e.target.value)}>
                      <option value="">Select variant…</option>
                      {VARIANTS.map((v) => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Year</label>
                    <select value={form.year} onChange={(e) => set("year", e.target.value)}>
                      <option value="">Select year…</option>
                      {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Appearance */}
              <div className="mv-form-section">
                <h3 className="mv-form-section-title">
                  <span className="mv-section-num">3</span> Appearance
                </h3>
                <div className="mv-grid-3">
                  <div className="form-group">
                    <label>Color</label>
                    <select value={form.color} onChange={(e) => set("color", e.target.value)}>
                      <option value="">Select color…</option>
                      {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  {form.color === "Custom" && (
                    <div className="form-group">
                      <label>Custom Color</label>
                      <input value={form.customColor} onChange={(e) => set("customColor", e.target.value)} placeholder="e.g. Midnight Blue" />
                    </div>
                  )}
                  <div className="form-group">
                    <label>Vehicle Type</label>
                    <select value={form.vehicleType} onChange={(e) => set("vehicleType", e.target.value)}>
                      <option value="">Select type…</option>
                      {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Technical */}
              <div className="mv-form-section">
                <h3 className="mv-form-section-title">
                  <span className="mv-section-num">4</span> Technical Details
                </h3>
                <div className="mv-grid-3">
                  <div className="form-group">
                    <label>Fuel Type</label>
                    <select value={form.fuelType} onChange={(e) => set("fuelType", e.target.value)}>
                      <option value="">Select fuel type…</option>
                      {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Transmission</label>
                    <select value={form.transmission} onChange={(e) => set("transmission", e.target.value)}>
                      <option value="">Select transmission…</option>
                      {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Drive Type</label>
                    <select value={form.driveType} onChange={(e) => set("driveType", e.target.value)}>
                      <option value="">Select drive type…</option>
                      {DRIVE_TYPES.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Other */}
              <div className="mv-form-section">
                <h3 className="mv-form-section-title">
                  <span className="mv-section-num">5</span> Other
                </h3>
                <div className="mv-grid-3">
                  <div className="form-group">
                    <label>Body Number</label>
                    <input value={form.bodyNumber} onChange={(e) => set("bodyNumber", e.target.value)} placeholder="Optional" />
                  </div>
                  <div className="form-group">
                    <label>Odometer (km)</label>
                    <input type="number" min={0} value={form.odometer} onChange={(e) => set("odometer", e.target.value)} placeholder="e.g. 45000" />
                  </div>
                </div>
              </div>

              <div className="mv-form-footer">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Saving…" : editId ? "Save Changes" : "Save & Add Photos →"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
              </div>
            </form>
          )}

          {/* Photo upload section — shown after vehicle is saved */}
          {pendingVehicleId && (
            <div className="mv-photo-section">
              <div className="mv-photo-section-header">
                <div>
                  <h3 className="mv-form-section-title" style={{ marginBottom: 2 }}>
                    <span className="mv-section-num">6</span> Vehicle Photos
                  </h3>
                  <p className="mv-photo-hint">Add photos of your vehicle (exterior, interior, damage, etc.)</p>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? "Uploading…" : "+ Upload Photos"}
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
                    await handlePhotoUpload(e.target.files);
                    e.target.value = "";
                  }
                }}
              />

              {pendingPhotos.length > 0 ? (
                <div className="mv-photo-grid">
                  {pendingPhotos.map((p) => (
                    <div key={p} className="mv-photo-thumb">
                      <img src={`${API_BASE}${p}`} alt="vehicle" onClick={() => setLightbox(p)} />
                      <button className="mv-photo-del" onClick={() => handlePhotoDelete(p)} title="Remove">✕</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mv-photo-empty">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".3"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  <p>No photos yet. Upload some to help identify your vehicle.</p>
                </div>
              )}

              <div className="mv-form-footer" style={{ marginTop: 16 }}>
                <button className="btn btn-primary" onClick={reset}>Done</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Vehicle list ── */}
      {vehicles.length === 0 && !showForm ? (
        <div className="mv-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".25"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg>
          <p>No vehicles registered yet.</p>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>Add your first vehicle</button>
        </div>
      ) : (
        <div className="mv-list">
          {vehicles.map((v) => (
            <VehicleRow
              key={v.id}
              vehicle={v}
              onEdit={() => handleEdit(v)}
              onDelete={() => handleDelete(v.id)}
              onViewDetails={() => navigate(`/my-vehicles/${v.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Vehicle row card ─────────────────────────────────────────────────────────
function VehicleRow({
  vehicle: v,
  onEdit,
  onDelete,
  onViewDetails,
}: {
  vehicle: VehicleDto;
  onEdit: () => void;
  onDelete: () => void;
  onViewDetails: () => void;
}) {
  const thumb = v.photos?.[0];

  return (
    <div className="mv-vehicle-row">
      {/* Left: thumbnail */}
      <div className="mv-vehicle-thumb" onClick={onViewDetails}>
        {thumb ? (
          <img src={`http://localhost:5033${thumb}`} alt={v.vehicleNumber} />
        ) : (
          <div className="mv-vehicle-thumb-placeholder">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".3"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg>
          </div>
        )}
        {v.photos && v.photos.length > 1 && (
          <span className="mv-photo-count">+{v.photos.length - 1}</span>
        )}
      </div>

      {/* Info */}
      <div className="mv-vehicle-info">
        <div className="mv-vehicle-top">
          <div>
            <span className="mv-plate">{v.vehicleNumber}</span>
            {v.year && <span className="mv-year">{v.year}</span>}
          </div>
          <div className="mv-vehicle-actions">
            <button className="btn btn-sm mv-view-btn" onClick={onViewDetails}>View Details</button>
            <button className="btn btn-edit btn-sm" onClick={onEdit}>Edit</button>
            <button className="btn btn-delete btn-sm" onClick={onDelete}>Remove</button>
          </div>
        </div>

        <p className="mv-vehicle-name">
          {v.make} {v.model}{v.variant ? ` · ${v.variant}` : ""}
        </p>

        <div className="mv-tags">
          {v.color && (
            <span className="mv-tag">
              <ColorDot color={v.color} />{v.color}
            </span>
          )}
          {v.vehicleType && <span className="mv-tag">{v.vehicleType}</span>}
          {v.fuelType && <span className="mv-tag">{v.fuelType}</span>}
          {v.transmission && <span className="mv-tag">{v.transmission}</span>}
          {v.driveType && <span className="mv-tag mv-tag--blue">{v.driveType}</span>}
        </div>
      </div>
    </div>
  );
}
