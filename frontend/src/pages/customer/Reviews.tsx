import { useState, useEffect, type FormEvent } from "react";
import { reviewApi } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import type { ReviewDto } from "../../types";

function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span style={{ color: "#f59e0b", fontSize: size, letterSpacing: 1 }}>
      {"★".repeat(n)}{"☆".repeat(5 - n)}
    </span>
  );
}

export default function Reviews() {
  const { user } = useAuth();
  const [myReviews, setMyReviews] = useState<ReviewDto[]>([]);
  const [allReviews, setAllReviews] = useState<ReviewDto[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ rating: "5", comment: "" });

  const load = () => {
    if (user) {
      reviewApi.byCustomer(user.id).then((d) => setMyReviews(d as ReviewDto[]));
      reviewApi.getAll().then((d) => setAllReviews(d as ReviewDto[]));
    }
  };
  useEffect(() => { load(); }, [user]);

  const reset = () => { setForm({ rating: "5", comment: "" }); setShowForm(false); };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await reviewApi.create({ rating: parseInt(form.rating), comment: form.comment, customerId: user!.id });
      reset();
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = allReviews.length
    ? (allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length).toFixed(1)
    : null;

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Service Reviews</h1>
          <p className="cp-page-sub">
            {allReviews.length} review{allReviews.length !== 1 ? "s" : ""}
            {avgRating && <> · avg {avgRating} / 5</>}
          </p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Write Review
          </button>
        )}
      </div>

      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-header">
            <h2>Submit a Review</h2>
            <button className="mv-close-btn" onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} className="cp-form-body">
            <div className="form-group">
              <label>Rating</label>
              <div className="cp-star-picker">
                {[5, 4, 3, 2, 1].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`cp-star-btn${form.rating === String(n) ? " cp-star-btn--active" : ""}`}
                    onClick={() => setForm((p) => ({ ...p, rating: String(n) }))}
                  >
                    <Stars n={n} size={16} /> <span>{n}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea
                value={form.comment}
                onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                rows={3}
                placeholder="Share your experience with our service…"
              />
            </div>
            <div className="cp-form-footer">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit Review"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {allReviews.length === 0 ? (
        <div className="cp-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          <p>No reviews yet. Be the first to share your experience.</p>
        </div>
      ) : (
        <div className="cp-review-grid">
          {allReviews.map((r) => (
            <div key={r.id} className={`cp-review-card${myReviews.some((m) => m.id === r.id) ? " cp-review-card--mine" : ""}`}>
              <div className="cp-review-top">
                <Stars n={r.rating} size={15} />
                {myReviews.some((m) => m.id === r.id) && <span className="cp-review-mine-badge">Your review</span>}
              </div>
              <p className="cp-review-comment">{r.comment || <em style={{ opacity: .5 }}>No comment.</em>}</p>
              <div className="cp-review-footer">
                <span className="cp-review-author">{r.customerName || "Customer"}</span>
                <span className="cp-review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
