import { useState, useEffect, type FormEvent } from "react";
import { vehicleMakesApi, type VehicleMakeDto } from "../../api/api";

export default function VehicleMakesManagement() {
  const [makes, setMakes] = useState<VehicleMakeDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Make form
  const [showMakeForm, setShowMakeForm] = useState(false);
  const [editMake, setEditMake] = useState<VehicleMakeDto | null>(null);
  const [makeName, setMakeName] = useState("");
  const [makeError, setMakeError] = useState("");
  const [makeSaving, setMakeSaving] = useState(false);

  // Model form (inline per make)
  const [addModelForId, setAddModelForId] = useState<number | null>(null);
  const [newModelName, setNewModelName] = useState("");
  const [modelError, setModelError] = useState("");
  const [modelSaving, setModelSaving] = useState(false);

  const load = () => {
    setLoading(true);
    vehicleMakesApi.getAll().then((d) => setMakes(d)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // ── Make CRUD ──────────────────────────────────────────────────────────────
  const resetMakeForm = () => {
    setMakeName(""); setEditMake(null); setShowMakeForm(false); setMakeError("");
  };

  const openEditMake = (m: VehicleMakeDto) => {
    setMakeName(m.name); setEditMake(m); setShowMakeForm(true); setMakeError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMakeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!makeName.trim()) { setMakeError("Make name is required."); return; }
    setMakeSaving(true); setMakeError("");
    try {
      if (editMake) {
        await vehicleMakesApi.update(editMake.id, {
          name: makeName.trim(),
          isActive: editMake.isActive,
          models: editMake.models,
        });
      } else {
        await vehicleMakesApi.create({ name: makeName.trim() });
      }
      resetMakeForm();
      load();
    } catch (err: unknown) {
      setMakeError(err instanceof Error ? err.message : "Failed to save make.");
    } finally {
      setMakeSaving(false);
    }
  };

  const handleToggleActive = async (m: VehicleMakeDto) => {
    try {
      if (m.isActive) {
        await vehicleMakesApi.delete(m.id); // soft-delete = deactivate
      } else {
        await vehicleMakesApi.update(m.id, { name: m.name, isActive: true, models: m.models });
      }
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update make.");
    }
  };

  // ── Model CRUD ─────────────────────────────────────────────────────────────
  const openAddModel = (id: number) => {
    setAddModelForId(id); setNewModelName(""); setModelError("");
  };

  const handleAddModel = async (makeId: number) => {
    if (!newModelName.trim()) { setModelError("Model name is required."); return; }
    setModelSaving(true); setModelError("");
    try {
      await vehicleMakesApi.addModel(makeId, newModelName.trim());
      setAddModelForId(null); setNewModelName("");
      load();
    } catch (err: unknown) {
      setModelError(err instanceof Error ? err.message : "Failed to add model.");
    } finally {
      setModelSaving(false);
    }
  };

  const handleRemoveModel = async (makeId: number, modelName: string, makeName: string) => {
    if (!confirm(`Remove model "${modelName}" from ${makeName}?`)) return;
    try {
      await vehicleMakesApi.removeModel(makeId, modelName);
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to remove model.");
    }
  };

  const filtered = makes.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Vehicle Makes</h1>
          <p className="cp-page-sub">
            {makes.length} make{makes.length !== 1 ? "s" : ""} — used in the customer vehicle registration form
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { resetMakeForm(); setShowMakeForm(true); }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Make
        </button>
      </div>

      {/* Add / Edit make form */}
      {showMakeForm && (
        <div className="cp-form-card" style={{ marginBottom: 20 }}>
          <div className="cp-form-header">
            <h2>{editMake ? "Edit Make" : "New Vehicle Make"}</h2>
            <button className="mv-close-btn" onClick={resetMakeForm}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <form onSubmit={handleMakeSubmit} style={{ padding: "16px 20px" }}>
            <div className="form-group" style={{ maxWidth: 400 }}>
              <label>Make Name <span className="req">*</span></label>
              <input
                value={makeName}
                onChange={(e) => setMakeName(e.target.value)}
                placeholder="e.g. Toyota, Honda, Suzuki…"
                required
                autoFocus
              />
            </div>
            {makeError && <p className="field-error" style={{ maxWidth: 400 }}>{makeError}</p>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={makeSaving}>
                {makeSaving ? "Saving…" : editMake ? "Update" : "Create"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetMakeForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: 14 }}>
        <input
          placeholder="Search makes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Makes list */}
      {loading ? (
        <p style={{ color: "var(--muted)", padding: "20px 0" }}>Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="mv-empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".25">
            <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/>
            <rect x="9" y="11" width="14" height="10" rx="2"/>
            <circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          </svg>
          <p>{search ? "No makes match your search." : "No vehicle makes yet. Add one above."}</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map((m) => (
            <div key={m.id} className="cp-form-card" style={{ padding: 0 }}>
              {/* Make header row */}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 18px", borderBottom: m.models.length > 0 || addModelForId === m.id ? "1px solid var(--border)" : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong style={{ fontSize: 15 }}>{m.name}</strong>
                  <span style={{
                    fontSize: 11, padding: "2px 8px", borderRadius: 20,
                    background: m.isActive ? "var(--success-bg, #dcfce7)" : "var(--muted-bg, #f3f4f6)",
                    color: m.isActive ? "var(--success, #16a34a)" : "var(--muted)",
                    fontWeight: 600,
                  }}>
                    {m.isActive ? "Active" : "Inactive"}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>
                    {m.models.length} model{m.models.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    className="btn btn-sm"
                    style={{ fontSize: 12 }}
                    onClick={() => openAddModel(m.id)}
                  >
                    + Add Model
                  </button>
                  <button className="btn btn-edit btn-sm" onClick={() => openEditMake(m)}>
                    Edit
                  </button>
                  <button
                    className={`btn btn-sm ${m.isActive ? "btn-delete" : "btn-secondary"}`}
                    onClick={() => handleToggleActive(m)}
                  >
                    {m.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>

              {/* Add model inline form */}
              {addModelForId === m.id && (
                <div style={{ padding: "12px 18px", borderBottom: m.models.length > 0 ? "1px solid var(--border)" : "none", background: "var(--surface-alt, #f9fafb)" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-start", maxWidth: 420 }}>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                      <input
                        value={newModelName}
                        onChange={(e) => setNewModelName(e.target.value)}
                        placeholder="e.g. Corolla, Civic, Swift…"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") { e.preventDefault(); handleAddModel(m.id); }
                          if (e.key === "Escape") { setAddModelForId(null); setNewModelName(""); }
                        }}
                      />
                      {modelError && addModelForId === m.id && (
                        <p className="field-error" style={{ marginTop: 4 }}>{modelError}</p>
                      )}
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleAddModel(m.id)}
                      disabled={modelSaving}
                      style={{ marginTop: 0 }}
                    >
                      {modelSaving ? "…" : "Add"}
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => { setAddModelForId(null); setNewModelName(""); setModelError(""); }}
                      style={{ marginTop: 0 }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Models list */}
              {m.models.length > 0 && (
                <div style={{ padding: "12px 18px", display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {m.models.map((model) => (
                    <span
                      key={model}
                      style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "4px 10px", borderRadius: 20,
                        background: "var(--surface-alt, #f3f4f6)",
                        border: "1px solid var(--border)",
                        fontSize: 13,
                      }}
                    >
                      {model}
                      <button
                        onClick={() => handleRemoveModel(m.id, model, m.name)}
                        style={{
                          background: "none", border: "none", cursor: "pointer",
                          color: "var(--muted)", padding: 0, lineHeight: 1,
                          fontSize: 14, display: "flex", alignItems: "center",
                        }}
                        title={`Remove ${model}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
