import { useState, useEffect, useRef, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { partRequestApi, vehicleApi, uploadApi, catalogApi, type CatalogCategory, type CatalogBrand } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import type { PartRequestDto, VehicleDto } from "../../types";

const API_BASE = "http://localhost:5033";

// ── Urgency / fulfillment options (these stay static) ────────────────────────
const URGENCY_LEVELS = ["Normal", "Urgent", "Emergency"];
const FULFILLMENT = ["Pickup from Garage", "Delivery to Address"];

const STATUS_CLASS: Record<string, string> = {
  Submitted: "badge-pending",
  Reviewing: "badge-confirmed",
  "Part Available": "badge-completed",
  Ordered: "badge-confirmed",
  "Ready for Pickup": "badge-completed",
  "Installation Scheduled": "badge-confirmed",
  Completed: "badge-completed",
  Unavailable: "badge-credit",
};

const URGENCY_CLASS: Record<string, string> = {
  Normal: "", Urgent: "appt-priority--urgent", Emergency: "appt-priority--emergency",
};

// ── Searchable part input ─────────────────────────────────────────────────────
function PartSearch({ value, onChange, suggestions }: {
  value: string;
  onChange: (v: string) => void;
  suggestions: string[];
}) {
  const [open, setOpen] = useState(false);
  const filtered = suggestions.filter((s) => s.toLowerCase().includes(value.toLowerCase()) && s !== value);

  return (
    <div style={{ position: "relative" }}>
      <input
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Type or search part name…"
        required
      />
      {open && filtered.length > 0 && (
        <div className="pr-suggestions">
          {filtered.slice(0, 8).map((s) => (
            <div key={s} className="pr-suggestion-item" onMouseDown={() => { onChange(s); setOpen(false); }}>
              {s}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Empty form ────────────────────────────────────────────────────────────────
const emptyForm = {
  vehicleId: "",
  plateNumber: "",
  partCategory: "",
  partName: "",
  preferredBrand: "",
  quantity: "1",
  description: "",
  urgency: "Normal",
  needsInstallation: false,
  fulfillmentMethod: "",
  preferredAppointmentDate: "",
};
type FormState = typeof emptyForm;

export default function PartRequests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<PartRequestDto[]>([]);
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [brands, setBrands] = useState<CatalogBrand[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  // Photo upload — after creation
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const load = () => {
    if (user) partRequestApi.byCustomer(user.id).then((d) => setRequests(d as PartRequestDto[]));
  };

  useEffect(() => {
    load();
    if (user) vehicleApi.byCustomer(user.id).then((d) => setVehicles(d as VehicleDto[]));
    catalogApi.getParts().then((d) => setCategories(d));
    catalogApi.getBrands().then((d) => setBrands(d));
  }, [user]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const reset = () => {
    setForm(emptyForm);
    setShowForm(false);
    setPendingId(null);
    setPendingPhotos([]);
  };

  const selectedVehicle = vehicles.find((v) => v.id === parseInt(form.vehicleId));
  const selectedCategory = categories.find((c) => c.name === form.partCategory);
  const partSuggestions = selectedCategory?.parts.map((p) => p.name) ?? [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await partRequestApi.create({
        partName: form.partName,
        partCategory: form.partCategory || null,
        preferredBrand: form.preferredBrand || null,
        quantity: parseInt(form.quantity) || 1,
        vehicleId: form.vehicleId ? parseInt(form.vehicleId) : null,
        plateNumber: form.plateNumber || selectedVehicle?.vehicleNumber || null,
        vehicleMake: selectedVehicle?.make || null,
        vehicleModel: selectedVehicle?.model || null,
        vehicleYear: selectedVehicle?.year || null,
        description: form.description || null,
        urgency: form.urgency,
        needsInstallation: form.needsInstallation,
        fulfillmentMethod: form.fulfillmentMethod || null,
        preferredAppointmentDate: form.preferredAppointmentDate ? new Date(form.preferredAppointmentDate).toISOString() : null,
        customerId: user!.id,
      }) as { id: number };
      setPendingId(result.id);
      setPendingPhotos([]);
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhotoUpload = async (files: FileList) => {
    if (!pendingId) return;
    setUploading(true);
    const result = await uploadApi.partRequestPhotos(pendingId, files) as { photos: string[] };
    setPendingPhotos(result.photos);
    setUploading(false);
  };

  const handlePhotoDelete = async (path: string) => {
    if (!pendingId) return;
    await uploadApi.deletePartRequestPhoto(pendingId, path);
    setPendingPhotos((p) => p.filter((x) => x !== path));
  };

  const active = requests.filter((r) => !["Completed", "Unavailable"].includes(r.status));
  const resolved = requests.filter((r) => ["Completed", "Unavailable"].includes(r.status));

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Part Requests</h1>
          <p className="cp-page-sub">{requests.length} total · {active.length} active</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Request
          </button>
        )}
      </div>

      {/* ── Form ── */}
      {showForm && !pendingId && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>Request a Part</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Section 1 — Vehicle */}
            <div className="appt-section">
              <div className="appt-section-title"><span className="mv-section-num">1</span> Vehicle Information</div>
              <div className="mv-grid-3">
                <div className="form-group">
                  <label>Select Your Vehicle</label>
                  <select value={form.vehicleId} onChange={(e) => set("vehicleId", e.target.value)}>
                    <option value="">Select vehicle…</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>{v.vehicleNumber} — {v.make} {v.model}{v.year ? ` (${v.year})` : ""}</option>
                    ))}
                  </select>
                </div>
                {!form.vehicleId && (
                  <div className="form-group">
                    <label>Or Enter Plate Number</label>
                    <input value={form.plateNumber} onChange={(e) => set("plateNumber", e.target.value)} placeholder="e.g. BA 1 PA 2345" />
                  </div>
                )}
              </div>
              {selectedVehicle && (
                <div className="pr-vehicle-info">
                  <span>{selectedVehicle.make} {selectedVehicle.model}</span>
                  {selectedVehicle.year && <span>{selectedVehicle.year}</span>}
                  {selectedVehicle.vinNumber && <span>VIN: {selectedVehicle.vinNumber}</span>}
                </div>
              )}
            </div>

            {/* Section 2 — Part */}
            <div className="appt-section">
              <div className="appt-section-title"><span className="mv-section-num">2</span> Part Information</div>
              <div className="mv-grid-3">
                <div className="form-group">
                  <label>Part Category <span className="req">*</span></label>
                  <select value={form.partCategory} onChange={(e) => { set("partCategory", e.target.value); set("partName", ""); }} required>
                    <option value="">Select category…</option>
                    {categories.length === 0
                      ? <option disabled>No categories registered yet</option>
                      : categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)
                    }
                  </select>
                </div>
                <div className="form-group">
                  <label>Part Name <span className="req">*</span></label>
                  <PartSearch
                    value={form.partName}
                    onChange={(v) => set("partName", v)}
                    suggestions={partSuggestions}
                  />
                  {form.partCategory && partSuggestions.length > 0 && !form.partName && (
                    <p className="appt-autofill-note">Suggestions available — start typing</p>
                  )}
                  {form.partCategory && partSuggestions.length === 0 && (
                    <p className="appt-autofill-note" style={{ color: "var(--muted)" }}>No products in this category yet — type your part name</p>
                  )}
                </div>
                <div className="form-group">
                  <label>Quantity <span className="req">*</span></label>
                  <input type="number" min={1} max={99} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} required />
                </div>
              </div>
              <div className="mv-grid-3" style={{ marginTop: 10 }}>
                <div className="form-group">
                  <label>Preferred Brand</label>
                  <select value={form.preferredBrand} onChange={(e) => set("preferredBrand", e.target.value)}>
                    <option value="">Any brand</option>
                    {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3 — Problem */}
            <div className="appt-section">
              <div className="appt-section-title"><span className="mv-section-num">3</span> Problem Description</div>
              <div className="form-group">
                <label>Describe the Problem</label>
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={3}
                  placeholder="Describe the issue — symptoms, when it started, what you've noticed. Photos can be added after submitting."
                />
              </div>
            </div>

            {/* Section 4 — Preferences */}
            <div className="appt-section">
              <div className="appt-section-title"><span className="mv-section-num">4</span> Request Preferences</div>
              <div className="mv-grid-3">
                <div className="form-group">
                  <label>Urgency</label>
                  <select value={form.urgency} onChange={(e) => set("urgency", e.target.value)}>
                    {URGENCY_LEVELS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Pickup / Delivery</label>
                  <select value={form.fulfillmentMethod} onChange={(e) => set("fulfillmentMethod", e.target.value)}>
                    <option value="">Select…</option>
                    {FULFILLMENT.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Preferred Appointment Date</label>
                  <input type="date" value={form.preferredAppointmentDate} onChange={(e) => set("preferredAppointmentDate", e.target.value)} />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <label className="appt-toggle" style={{ display: "inline-flex" }}>
                  <span className="appt-toggle-label">Need Installation at Garage?</span>
                  <button
                    type="button"
                    className={`appt-toggle-btn${form.needsInstallation ? " appt-toggle-btn--on" : ""}`}
                    onClick={() => set("needsInstallation", !form.needsInstallation)}
                    role="switch"
                    aria-checked={form.needsInstallation}
                  >
                    <span className="appt-toggle-thumb" />
                  </button>
                </label>
              </div>
            </div>

            <div className="cp-form-footer" style={{ padding: "14px 20px", borderTop: "1px solid var(--border)", background: "var(--bg)" }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit & Add Photos →"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Photo upload step ── */}
      {pendingId && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>Add Photos (Optional)</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div className="mv-photo-section">
            <div className="mv-photo-section-header">
              <div>
                <p style={{ fontSize: ".84rem", fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>Request submitted successfully</p>
                <p className="mv-photo-hint">Upload photos of the damaged part, dashboard warning, or vehicle area. This helps us identify the correct part.</p>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => photoInputRef.current?.click()} disabled={uploading}>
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
                if (e.target.files?.length) { await handlePhotoUpload(e.target.files); e.target.value = ""; }
              }}
            />
            {pendingPhotos.length > 0 ? (
              <div className="mv-photo-grid">
                {pendingPhotos.map((p) => (
                  <div key={p} className="mv-photo-thumb">
                    <img src={`${API_BASE}${p}`} alt="" onClick={() => setLightbox(p)} />
                    <button className="mv-photo-del" onClick={() => handlePhotoDelete(p)}>✕</button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mv-photo-empty">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".3"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                <p>No photos yet — photos help us find the right part faster.</p>
              </div>
            )}
            <div className="cp-form-footer" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={reset}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* ── List ── */}
      {requests.length === 0 && !showForm ? (
        <div className="cp-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".2">
            <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
          </svg>
          <p>No part requests yet.</p>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>Submit your first request</button>
        </div>
      ) : (
        <div className="cp-list">
          {active.length > 0 && (
            <>
              <p className="cp-list-section-label">Active</p>
              {active.map((r) => (
                <PartRequestRow key={r.id} req={r} onClick={() => navigate(`/part-requests/${r.id}`)} />
              ))}
            </>
          )}
          {resolved.length > 0 && (
            <>
              <p className="cp-list-section-label" style={{ marginTop: 20 }}>Resolved</p>
              {resolved.map((r) => (
                <PartRequestRow key={r.id} req={r} onClick={() => navigate(`/part-requests/${r.id}`)} />
              ))}
            </>
          )}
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

function PartRequestRow({ req: r, onClick }: { req: PartRequestDto; onClick: () => void }) {
  const thumb = r.photos?.[0];
  return (
    <div className="cp-row cp-row--clickable" onClick={onClick}>
      <div className="pr-row-thumb">
        {thumb ? (
          <img src={`${API_BASE}${thumb}`} alt="" />
        ) : (
          <div className="pr-row-thumb-placeholder">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".3"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
          </div>
        )}
      </div>
      <div className="cp-row-body">
        <div className="cp-row-top">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="cp-row-title">{r.partName}</span>
            {r.partCategory && <span className="mv-tag" style={{ fontSize: ".7rem" }}>{r.partCategory}</span>}
            {r.urgency !== "Normal" && (
              <span className={`appt-priority-badge ${URGENCY_CLASS[r.urgency] ?? ""}`}>{r.urgency}</span>
            )}
          </div>
          <div className="cp-row-actions">
            <span className={`badge ${STATUS_CLASS[r.status] ?? ""}`}>{r.status}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity=".4"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {(r.vehicleNumber || r.plateNumber) && (
            <p className="cp-row-meta">Vehicle: {r.vehicleNumber || r.plateNumber}</p>
          )}
          {r.vehicleMake && <p className="cp-row-meta">{r.vehicleMake} {r.vehicleModel}{r.vehicleYear ? ` (${r.vehicleYear})` : ""}</p>}
          <p className="cp-row-meta">Qty: {r.quantity}</p>
          {r.needsInstallation && <p className="cp-row-meta">Installation needed</p>}
        </div>
        {r.description && <p className="cp-row-notes">{r.description.length > 100 ? r.description.slice(0, 100) + "…" : r.description}</p>}
        <p className="cp-row-meta">{new Date(r.createdAt).toLocaleDateString()}</p>
      </div>
    </div>
  );
}
