import { useState, useEffect } from "react";
import { reviewApi } from "../../api/api";
import type { ReviewDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 12;

function Stars({ rating }: { rating: number }) {
  return (
    <span style={{ color: "#f59e0b", fontSize: ".9rem" }}>
      {"★".repeat(rating)}{"☆".repeat(5 - rating)}
    </span>
  );
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState<ReviewDto[]>([]);
  const [search, setSearch] = useState("");
  const [filterRating, setFilterRating] = useState("");
  const [page, setPage] = useState(1);

  const load = () => reviewApi.getAll().then((d) => setReviews(d as ReviewDto[]));
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this review?")) return;
    await reviewApi.delete(id);
    load();
  };

  const filtered = reviews.filter((r) => {
    const matchSearch = `${r.customerName ?? ""} ${r.comment ?? ""}`.toLowerCase().includes(search.toLowerCase());
    const matchRating = !filterRating || r.rating === parseInt(filterRating);
    return matchSearch && matchRating;
  });

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "—";

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Reviews</h1>
          <p className="cp-page-sub">{reviews.length} reviews · avg {avgRating} ★</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <div className="search-bar" style={{ flex: 1, marginBottom: 0 }}>
          <input
            placeholder="Search by customer or comment..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          value={filterRating}
          onChange={(e) => { setFilterRating(e.target.value); setPage(1); }}
          style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit" }}
        >
          <option value="">All Ratings</option>
          {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}
        </select>
      </div>

      {/* Rating summary bar */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {[5, 4, 3, 2, 1].map((r) => {
          const count = reviews.filter((x) => x.rating === r).length;
          const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
          return (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".78rem" }}>
              <span style={{ color: "#f59e0b", width: 20 }}>{r}★</span>
              <div style={{ width: 80, height: 6, background: "var(--border)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: "#f59e0b", borderRadius: 3 }} />
              </div>
              <span style={{ color: "var(--muted)", minWidth: 28 }}>{count}</span>
            </div>
          );
        })}
      </div>

      <div className="review-grid">
        {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((r) => (
          <div key={r.id} className="review-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
              <Stars rating={r.rating} />
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(r.id)}>Delete</button>
            </div>
            {r.comment && <p className="review-comment">"{r.comment}"</p>}
            <div className="review-author">
              <strong>{r.customerName ?? "Anonymous"}</strong>
              <span style={{ marginLeft: 8, color: "var(--muted)" }}>{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="empty-msg" style={{ gridColumn: "1/-1" }}>No reviews found.</p>
        )}
      </div>
      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  );
}
