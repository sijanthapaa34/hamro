import { useState, useEffect, type FormEvent } from "react";
import { categoryApi } from "../../api/api";
import type { CategoryDto } from "../../types";

export default function CategoriesManagement() {
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () =>
    categoryApi.getAll().then((d) => setCategories(d as CategoryDto[]));

  useEffect(() => { load(); }, []);

  const reset = () => {
    setName(""); setEditId(null); setShowForm(false); setError("");
  };

  const handleEdit = (c: CategoryDto) => {
    setName(c.name); setEditId(c.id); setShowForm(true); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Category name is required."); return; }
    setLoading(true); setError("");
    try {
      if (editId) await categoryApi.update(editId, { name: name.trim() });
      else await categoryApi.create({ name: name.trim() });
      reset(); load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save category.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, catName: string) => {
    if (!confirm(`Delete category "${catName}"? Parts assigned to it may be affected.`)) return;
    try {
      await categoryApi.delete(id);
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete category.");
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Categories</h1>
          <p className="cp-page-sub">{categories.length} categories &mdash; used to organise parts &amp; inventory</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { reset(); setShowForm(true); }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Category
        </button>
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="cp-form-card" style={{ marginBottom: 20 }}>
          <div className="cp-form-header">
            <h2>{editId ? "Edit Category" : "New Category"}</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: "16px 20px" }}>
            <div className="form-group" style={{ maxWidth: 400 }}>
              <label>
                Category Name <span className="req">*</span>
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Brakes, Engine, Filters..."
                required
                autoFocus
              />
            </div>
            {error && <p className="field-error" style={{ maxWidth: 400 }}>{error}</p>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Saving..." : editId ? "Update" : "Create"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={reset}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: 14 }}>
        <input
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th style={{ width: 140 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((c, i) => (
            <tr key={c.id}>
              <td style={{ color: "var(--muted)", width: 48 }}>{i + 1}</td>
              <td><strong>{c.name}</strong></td>
              <td>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-edit btn-sm" onClick={() => handleEdit(c)}>
                    Edit
                  </button>
                  <button className="btn btn-delete btn-sm" onClick={() => handleDelete(c.id, c.name)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={3} className="empty-msg">
                {search ? "No categories match your search." : "No categories yet. Add one above."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
