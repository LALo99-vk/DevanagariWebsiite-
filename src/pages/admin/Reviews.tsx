import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import {
  REVIEW_PHOTO_BUCKET,
  reviewPhotoUrl,
  type CustomerReviewRow,
  type ReviewStatus,
} from "../../services/customerReviews";

const STATUS_LABEL: Record<ReviewStatus, string> = { pending: "Waiting", approved: "On the site", hidden: "Hidden" };
const STATUS_CHIP: Record<ReviewStatus, string> = {
  pending: "adm-chip adm-chip-amber",
  approved: "adm-chip adm-chip-sage",
  hidden: "adm-chip adm-chip-plain",
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Tells AdminLayout to refresh the waiting-reviews badge. */
export const REVIEWS_CHANGED = "admin:reviews-changed";

const Reviews = () => {
  const [rows, setRows] = useState<CustomerReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ReviewStatus>("pending");
  const [saving, setSaving] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("customer_reviews")
      .select("id, user_id, name, role, text, photo_path, status, created_at, approved_at")
      .order("created_at", { ascending: false });
    if (error) setError("Could not load reviews. Please refresh the page.");
    else setRows((data as CustomerReviewRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(
    () => ({
      pending: rows.filter((r) => r.status === "pending").length,
      approved: rows.filter((r) => r.status === "approved").length,
      hidden: rows.filter((r) => r.status === "hidden").length,
    }),
    [rows]
  );
  const shown = rows.filter((r) => r.status === filter);

  const setStatus = async (row: CustomerReviewRow, status: ReviewStatus) => {
    setSaving(row.id);
    setError(null);
    // keep the first publish time so a re-published review keeps its place on the rail
    const approved_at = status === "approved" ? row.approved_at ?? new Date().toISOString() : row.approved_at;
    const { error } = await supabase.from("customer_reviews").update({ status, approved_at }).eq("id", row.id);
    setSaving(null);
    if (error) {
      setError("Could not update the review. Please try again.");
      return;
    }
    setRows((list) => list.map((r) => (r.id === row.id ? { ...r, status, approved_at } : r)));
    window.dispatchEvent(new Event(REVIEWS_CHANGED));
  };

  const remove = async (row: CustomerReviewRow) => {
    setSaving(row.id);
    setError(null);
    const { error } = await supabase.from("customer_reviews").delete().eq("id", row.id);
    if (!error && row.photo_path) {
      const { error: photoError } = await supabase.storage.from(REVIEW_PHOTO_BUCKET).remove([row.photo_path]);
      if (photoError) console.error("Review photo not removed:", photoError);
    }
    setSaving(null);
    setConfirmDelete(null);
    if (error) {
      setError("Could not delete the review. Please try again.");
      return;
    }
    setRows((list) => list.filter((r) => r.id !== row.id));
    window.dispatchEvent(new Event(REVIEWS_CHANGED));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <h1 className="adm-title">
        <em>Reviews</em>
      </h1>
      <p className="adm-lede">
        Reviews customers send from the Home page. Nothing shows on the site until you publish it; published reviews appear
        after the shop's own.
      </p>

      <div role="tablist" aria-label="Filter reviews" className="mt-6 flex flex-wrap gap-2">
        {(["pending", "approved", "hidden"] as const).map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              filter === f ? "bg-adm-forest text-adm-paper" : "bg-adm-sunk text-adm-ink-2 hover:bg-adm-rule-soft"
            }`}
          >
            {STATUS_LABEL[f]} <span className="adm-num opacity-80">{counts[f]}</span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-lg bg-adm-brick-wash px-4 py-3 text-sm font-semibold text-adm-brick-ink">
          {error}
        </p>
      )}

      <div className="adm-panel mt-5 divide-y divide-adm-rule-soft">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-adm-ink-3">Loading reviews…</p>
        ) : shown.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-adm-ink-3">
            {filter === "pending" ? "No reviews waiting. You're all caught up." : "No reviews here."}
          </p>
        ) : (
          shown.map((r) => {
            const photo = reviewPhotoUrl(r.photo_path);
            const busy = saving === r.id;
            return (
              <article key={r.id} className={`px-5 py-5 ${r.status === "pending" ? "bg-adm-raised" : ""}`}>
                <div className="flex items-start gap-4">
                  {photo ? (
                    <a href={photo} target="_blank" rel="noreferrer" className="shrink-0" title="Open photo">
                      <img src={photo} alt={`Photo sent by ${r.name}`} className="h-14 w-14 rounded-full object-cover" />
                    </a>
                  ) : (
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-adm-sunk text-center text-[11px] leading-tight text-adm-ink-3">
                      No photo
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[15px] font-bold text-adm-ink">{r.name}</span>
                      <span className={STATUS_CHIP[r.status]}>{STATUS_LABEL[r.status]}</span>
                      <span className="ml-auto text-[13px] text-adm-ink-3">{when(r.created_at)}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-adm-ink-2">{r.role}</p>
                    <div className="mt-3 space-y-2 whitespace-pre-line text-[15px] leading-relaxed text-adm-ink">{r.text}</div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {r.status !== "approved" && (
                        <button className="adm-btn" disabled={busy} onClick={() => setStatus(r, "approved")}>
                          Publish on the site
                        </button>
                      )}
                      {r.status !== "hidden" && (
                        <button className="adm-btn-ghost" disabled={busy} onClick={() => setStatus(r, "hidden")}>
                          {r.status === "approved" ? "Take off the site" : "Hide"}
                        </button>
                      )}
                      {confirmDelete === r.id ? (
                        <span className="flex items-center gap-3 text-sm">
                          <span className="text-adm-ink-2">Delete for good?</span>
                          <button className="adm-link text-sm font-bold text-adm-brick-ink" disabled={busy} onClick={() => remove(r)}>
                            Yes, delete
                          </button>
                          <button className="adm-link text-sm" disabled={busy} onClick={() => setConfirmDelete(null)}>
                            Keep
                          </button>
                        </span>
                      ) : (
                        <button className="adm-link text-sm" disabled={busy} onClick={() => setConfirmDelete(r.id)}>
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Reviews;
