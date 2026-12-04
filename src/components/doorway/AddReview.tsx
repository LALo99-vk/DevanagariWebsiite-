import { useEffect, useId, useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { REVIEW_LIMITS, hasPendingReview, preparePhoto, submitReview } from "../../services/customerReviews";

/**
 * The last letter on the Honest Reviews rail: a blank sheet that invites the
 * visitor to add their own. Signed-in customers open a short form (photo, name,
 * designation, review); the review waits for the shop to publish it.
 */

// Survives the Google sign-in round trip so the form opens when they come back.
const RESUME_KEY = "devanagari:add-review";

type Phase = "idle" | "sending" | "sent";

const fieldClass =
  "mt-1.5 w-full rounded-[10px] border border-door-ink/20 bg-door-rice px-3.5 py-2.5 font-sans text-[15px] text-door-ink placeholder:text-door-ink/40 transition-colors focus:border-door-leaf focus:outline-none focus:ring-2 focus:ring-door-leaf/20";
const labelClass = "block font-sans text-[13px] font-bold text-door-ink/80";
const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-door-marigold px-5 py-2.5 font-sans text-[14px] font-bold text-door-ink transition-colors hover:bg-door-marigold-2 focus-visible:outline-door-leaf disabled:cursor-default disabled:opacity-60";

export const AddReviewCard = () => {
  const { user, loading, loginWithGoogle } = useAuth();
  const [pending, setPending] = useState(false);
  const [signInError, setSignInError] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!user) return setPending(false);
    let cancelled = false;
    hasPendingReview(user.id).then((p) => !cancelled && setPending(p));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const open = () => dialogRef.current?.showModal();

  // Back from Google sign-in: bring the card into view and open the form.
  useEffect(() => {
    if (loading || !user || sessionStorage.getItem(RESUME_KEY) !== "1") return;
    sessionStorage.removeItem(RESUME_KEY);
    cardRef.current?.closest("section")?.scrollIntoView({ block: "start" });
    cardRef.current?.scrollIntoView({ block: "nearest", inline: "end" });
    hasPendingReview(user.id).then((p) => (p ? setPending(true) : open()));
  }, [loading, user]);

  const signIn = async () => {
    setSignInError(false);
    sessionStorage.setItem(RESUME_KEY, "1");
    const { error } = await loginWithGoogle();
    if (error) {
      sessionStorage.removeItem(RESUME_KEY);
      setSignInError(true);
    }
  };

  return (
    <section
      ref={cardRef}
      aria-labelledby="add-review-heading"
      className="flex h-[452px] w-[84vw] max-w-[380px] shrink-0 snap-start flex-col rounded-[14px] border-2 border-dashed border-door-sand/60 bg-door-wall-2 px-6 pb-6 pt-7 text-door-paper sm:h-[470px] sm:w-[380px] sm:px-[30px] sm:pt-[30px]"
    >
      <span aria-hidden="true" className="block h-[26px] font-lora text-[72px] leading-[0.5] text-door-marigold">
        “
      </span>
      <h3 id="add-review-heading" className="font-lora text-[30px] leading-[1.15] text-door-sand">
        Your turn to write
      </h3>
      <p className="mt-3 font-lora text-[17px] italic leading-[1.6] text-door-paper/85">
        Tried Devanagari at home? Tell us how it went, in your own words and in any language.
      </p>

      <div className="mt-auto">
        {pending ? (
          <p role="status" className="rounded-[10px] bg-door-paper/10 px-4 py-3.5 font-sans text-[14px] leading-[1.55] text-door-paper">
            Thank you! Your review is with the shop. It will appear here once they have read it.
          </p>
        ) : user ? (
          <button type="button" onClick={open} className={primaryBtn}>
            Add your review
          </button>
        ) : (
          <>
            <button type="button" onClick={signIn} disabled={loading} className={primaryBtn}>
              Sign in to add your review
            </button>
            <p className="mt-3 font-sans text-[12.5px] leading-[1.5] text-door-paper/60">
              {signInError ? "Sign-in didn't start. Please try again." : "Sign in with Google. It only takes a moment."}
            </p>
          </>
        )}
      </div>

      {user && <ReviewForm dialogRef={dialogRef} onSent={() => setPending(true)} />}
    </section>
  );
};

const ReviewForm = ({
  dialogRef,
  onSent,
}: {
  dialogRef: React.RefObject<HTMLDialogElement>;
  onSent: () => void;
}) => {
  const { user } = useAuth();
  const uid = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(
    () => String(user?.user_metadata?.full_name || user?.user_metadata?.name || "").slice(0, REVIEW_LIMITS.name)
  );
  const [role, setRole] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const close = () => dialogRef.current?.close();

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setPreparing(true);
    try {
      const blob = await preparePhoto(file);
      setPhoto(blob);
      setPreview(URL.createObjectURL(blob));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPreparing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPreview(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || phase === "sending") return;
    if (text.trim().length < REVIEW_LIMITS.textMin) {
      setError("Please write a little more in your review.");
      return;
    }
    setError(null);
    setPhase("sending");
    try {
      await submitReview(user.id, { name, role, text, photo });
      setPhase("sent");
      onSent();
    } catch (err) {
      setPhase("idle");
      setError((err as Error).message);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${uid}-title`}
      onClick={(e) => e.target === e.currentTarget && phase !== "sending" && close()}
      onCancel={(e) => phase === "sending" && e.preventDefault()}
      className="m-auto w-[calc(100vw-24px)] max-w-[480px] rounded-[16px] bg-[#F1E7D5] p-0 text-door-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] backdrop:bg-door-wall/75 backdrop:backdrop-blur-[2px]"
    >
      <div className="max-h-[calc(100dvh-24px)] overflow-y-auto px-5 pb-6 pt-5 sm:px-7 sm:pb-7 sm:pt-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${uid}-title`} className="font-lora text-[26px] leading-[1.2]">
            {phase === "sent" ? "Thank you!" : "Add your review"}
          </h2>
          <button
            type="button"
            onClick={close}
            disabled={phase === "sending"}
            aria-label="Close"
            className="-mr-2 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-door-ink/70 hover:bg-door-ink/[0.06] focus-visible:outline-door-leaf"
          >
            <X size={20} />
          </button>
        </div>

        {phase === "sent" ? (
          <div role="status">
            <p className="mt-3 font-lora text-[17px] italic leading-[1.6]">
              Your review has reached the shop. It will appear among the Honest Reviews once they have read it.
            </p>
            <button type="button" onClick={close} className={`${primaryBtn} mt-6`}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <div>
              <span className={labelClass} id={`${uid}-photo`}>
                Your photo <span className="font-normal text-door-ink/55">(optional)</span>
              </span>
              <div className="mt-2 flex items-center gap-4">
                {preview ? (
                  <img src={preview} alt="Your photo" className="h-16 w-16 shrink-0 rounded-full object-cover" />
                ) : (
                  <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-dashed border-door-ink/25 text-door-ink/45">
                    <Camera size={22} />
                  </span>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={preparing || phase === "sending"}
                    aria-describedby={`${uid}-photo`}
                    className="rounded font-sans text-[14px] font-bold text-door-leaf underline decoration-door-leaf/30 underline-offset-4 hover:decoration-door-leaf focus-visible:outline-door-leaf"
                  >
                    {preparing ? "Preparing…" : preview ? "Change photo" : "Choose a photo"}
                  </button>
                  {preview && (
                    <button
                      type="button"
                      onClick={removePhoto}
                      disabled={phase === "sending"}
                      className="rounded font-sans text-[14px] text-door-ink/65 underline decoration-door-ink/20 underline-offset-4 hover:text-door-ink focus-visible:outline-door-leaf"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(e) => pickPhoto(e.target.files?.[0])}
                />
              </div>
            </div>

            <div>
              <label htmlFor={`${uid}-name`} className={labelClass}>
                Name
              </label>
              <input
                id={`${uid}-name`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={REVIEW_LIMITS.name}
                autoComplete="name"
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor={`${uid}-role`} className={labelClass}>
                Profession or designation
              </label>
              <input
                id={`${uid}-role`}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                maxLength={REVIEW_LIMITS.role}
                placeholder="e.g. Teacher, Bengaluru"
                autoComplete="organization-title"
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor={`${uid}-text`} className={labelClass}>
                Your review
              </label>
              <textarea
                id={`${uid}-text`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
                minLength={REVIEW_LIMITS.textMin}
                maxLength={REVIEW_LIMITS.text}
                rows={5}
                placeholder="What did you make, who had it, how did it taste?"
                className={`${fieldClass} resize-y font-lora text-[16px] leading-[1.6]`}
              />
              <span className="mt-1 block text-right font-sans text-[12px] text-door-ink/50" aria-live="polite">
                {text.length > REVIEW_LIMITS.text - 200 ? `${REVIEW_LIMITS.text - text.length} characters left` : ""}
              </span>
            </div>

            {error && (
              <p role="alert" className="rounded-[10px] bg-[#F6D9C8] px-3.5 py-2.5 font-sans text-[14px] font-semibold text-[#7A2E12]">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
              <button type="submit" disabled={phase === "sending" || preparing} className={primaryBtn}>
                {phase === "sending" ? "Sending…" : "Send review"}
              </button>
              <p className="font-sans text-[12.5px] leading-[1.5] text-door-ink/60">
                The shop reads every review before it appears on the site.
              </p>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
};
