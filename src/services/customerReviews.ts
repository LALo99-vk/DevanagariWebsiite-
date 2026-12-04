import { supabase } from "../lib/supabaseClient";
import type { Review } from "../data/reviews";

/**
 * Reviews customers send from the "Add your review" card on Home
 * (table public.customer_reviews, photos in the public "review-photos" bucket;
 * see database-customer-reviews.sql). A review shows on Home only once an
 * admin publishes it from Admin → Reviews.
 */

export const REVIEW_PHOTO_BUCKET = "review-photos";
export const REVIEW_LIMITS = { name: 80, role: 100, textMin: 10, text: 2000 } as const;

export type ReviewStatus = "pending" | "approved" | "hidden";

export type CustomerReviewRow = {
  id: string;
  user_id: string;
  name: string;
  role: string;
  text: string;
  photo_path: string | null;
  status: ReviewStatus;
  created_at: string;
  approved_at: string | null;
};

export const reviewPhotoUrl = (path: string | null) =>
  path ? supabase.storage.from(REVIEW_PHOTO_BUCKET).getPublicUrl(path).data.publicUrl : undefined;

const detectLang = (s: string): Review["lang"] =>
  /[ಀ-೿]/.test(s) ? "kn" : /[ఀ-౿]/.test(s) ? "te" : undefined;

export const toReview = (r: CustomerReviewRow): Review => ({
  id: r.id,
  name: r.name,
  role: r.role,
  text: r.text,
  photo: reviewPhotoUrl(r.photo_path),
  lang: detectLang(r.text),
});

/** Published customer reviews, oldest first, so new ones join the end of the rail. */
export async function fetchPublishedReviews(): Promise<Review[]> {
  const { data, error } = await supabase
    .from("customer_reviews")
    .select("id, user_id, name, role, text, photo_path, status, created_at, approved_at")
    .eq("status", "approved")
    .order("approved_at", { ascending: true })
    .limit(200);
  if (error) {
    console.error("Could not load customer reviews:", error);
    return [];
  }
  return ((data as CustomerReviewRow[]) || []).map(toReview);
}

/** Whether this customer already has a review waiting for the shop. */
export async function hasPendingReview(userId: string): Promise<boolean> {
  const { count } = await supabase
    .from("customer_reviews")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "pending");
  return (count || 0) > 0;
}

/**
 * Crop the photo to a centred square and shrink it to 320px WebP (JPEG where the
 * browser cannot encode WebP), so uploads stay small whatever the phone sends.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo (JPG, PNG or WebP).");
  if (file.size > 15 * 1024 * 1024) throw new Error("That photo is too large. Please choose one under 15 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("We couldn't read that photo. Please try a JPG or PNG.");
  });
  const side = Math.min(bitmap.width, bitmap.height);
  const size = Math.min(320, side);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.85));
  const blob = (await encode("image/webp").then((b) => (b?.type === "image/webp" ? b : null))) || (await encode("image/jpeg"));
  if (!blob) throw new Error("We couldn't prepare that photo. Please try another.");
  return blob;
}

export async function submitReview(
  userId: string,
  entry: { name: string; role: string; text: string; photo: Blob | null }
): Promise<void> {
  let photo_path: string | null = null;
  if (entry.photo) {
    const ext = entry.photo.type === "image/webp" ? "webp" : "jpg";
    photo_path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from(REVIEW_PHOTO_BUCKET)
      .upload(photo_path, entry.photo, { contentType: entry.photo.type, upsert: false });
    if (error) {
      console.error("Review photo upload failed:", error);
      throw new Error("Your photo didn't upload. Please try again, or send the review without a photo.");
    }
  }
  const { error } = await supabase.from("customer_reviews").insert({
    user_id: userId,
    name: entry.name.trim(),
    role: entry.role.trim(),
    text: entry.text.trim(),
    photo_path,
  });
  if (error) {
    console.error("Review submit failed:", error);
    if (error.code === "23505") throw new Error("You already have a review waiting for the shop to read.");
    throw new Error("Your review didn't send. Please try again in a moment.");
  }
}
