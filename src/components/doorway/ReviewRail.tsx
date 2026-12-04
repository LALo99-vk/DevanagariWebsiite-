import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { reviews as clientReviews, type Review } from "../../data/reviews";
import { fetchPublishedReviews } from "../../services/customerReviews";
import { AddReviewCard } from "./AddReview";

/**
 * Honest Reviews as rice-paper letters laid side by side on the green wall.
 * The row scroll-snaps; arrows, the pills under it, swipe and the keyboard all
 * move it. Every card has the same height; a long review folds and opens in
 * place with "Read more". The client's reviews come first, then reviews
 * customers sent from the site (once published), then the "Add your review" card.
 */

const hasKannada = (s: string) => /[ಀ-೿]/.test(s);
const nameFont = (s: string) => (hasKannada(s) ? "font-kannada" : "font-lora");
const textFont = (lang?: Review["lang"]) =>
  lang === "kn" ? "font-kannada" : lang === "te" ? "font-telugu" : "font-lora italic";

const Letter = ({ review, index }: { review: Review; index: number }) => {
  const [open, setOpen] = useState(false);
  const [folds, setFolds] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const id = `review-text-${index}`;

  // only offer "Read more" when the folded text is actually cut
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el || open) return;
    const measure = () =>
      setFolds(el.scrollHeight > el.clientHeight + 1 || !!review.credentials);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, review.credentials]);

  return (
    <figure
      // every letter keeps the same size; an opened review scrolls inside its card
      className="flex h-[452px] w-[84vw] max-w-[380px] shrink-0 snap-start flex-col rounded-[14px] bg-[#F1E7D5] px-6 pb-6 pt-7 text-door-ink shadow-[0_18px_30px_-20px_rgba(0,0,0,0.6)] sm:h-[470px] sm:w-[380px] sm:px-[30px] sm:pt-[30px]"
    >
      <span aria-hidden="true" className="block h-[26px] font-lora text-[72px] leading-[0.5] text-door-marigold">
        “
      </span>
      <div
        ref={textRef}
        id={id}
        lang={review.lang}
        tabIndex={open ? 0 : undefined}
        className={`text-[16.5px] leading-[1.65] sm:text-[17px] ${textFont(review.lang)} ${
          open
            ? "-mr-3 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-5 pr-3 [mask-image:linear-gradient(to_bottom,black_calc(100%-28px),transparent)] [scrollbar-color:rgba(47,90,34,0.45)_transparent] [scrollbar-width:thin] focus-visible:outline-door-leaf"
            : "line-clamp-[9]"
        }`}
      >
        {review.text.split(/\n\s*\n/).map((p, i) => (
          <p key={i} className={i ? "mt-2.5" : ""}>
            {p}
          </p>
        ))}
        {open && review.credentials && (
          <p className="mt-4 font-sans text-[13px] not-italic leading-[1.5] text-door-ink/70">{review.credentials}</p>
        )}
      </div>
      {(folds || open) && (
        <button
          type="button"
          onClick={() => {
            if (open && textRef.current) textRef.current.scrollTop = 0;
            setOpen((o) => !o);
          }}
          aria-expanded={open}
          aria-controls={id}
          className="mt-2 shrink-0 self-start rounded font-sans text-[13px] font-bold text-door-leaf underline decoration-door-leaf/30 underline-offset-4 transition-colors hover:decoration-door-leaf focus-visible:outline-door-leaf"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
      <figcaption className="mt-auto flex h-[94px] shrink-0 items-center gap-3.5 border-t border-door-ink/[0.12] pt-[18px]">
        {/* no photo: just the name and profession, no placeholder */}
        {review.photo && (
          <img
            src={review.photo}
            alt=""
            width={56}
            height={56}
            loading="lazy"
            decoding="async"
            className="h-14 w-14 shrink-0 rounded-full object-cover"
          />
        )}
        <span className="min-w-0">
          <span className={`block text-[17px] font-semibold leading-[1.3] ${nameFont(review.name)}`}>{review.name}</span>
          <span
            className={`mt-0.5 text-[12.5px] leading-[1.45] text-door-ink/70 ${
              hasKannada(review.role) ? "font-kannada" : "font-sans"
            } line-clamp-2`}
          >
            {review.role}
          </span>
        </span>
      </figcaption>
    </figure>
  );
};

export const ReviewRail = () => {
  const railRef = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(0); // index of the first card in view
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [sent, setSent] = useState<Review[]>([]);
  const reviews = [...clientReviews, ...sent];
  const count = reviews.length + 1; // + the "Add your review" card

  useEffect(() => {
    let cancelled = false;
    fetchPublishedReviews().then((list) => !cancelled && setSent(list));
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = () => Array.from(railRef.current?.children ?? []) as HTMLElement[];

  const sync = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const left = rail.scrollLeft;
    const list = cards();
    let i = 0;
    list.forEach((c, n) => {
      if (c.offsetLeft - list[0].offsetLeft <= left + 8) i = n;
    });
    setFirst(i);
    setAtStart(left <= 4);
    setAtEnd(left + rail.clientWidth >= rail.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    sync();
    rail.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      rail.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync]);

  // published customer reviews arrive after the first paint
  useEffect(() => sync(), [sent.length, sync]);

  const goTo = (i: number) => {
    const rail = railRef.current;
    const list = cards();
    if (!rail || !list.length) return;
    const n = Math.max(0, Math.min(count - 1, i));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: list[n].offsetLeft - list[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  const arrowClass =
    "grid h-11 w-11 place-items-center rounded-full bg-door-marigold text-door-ink transition-[background-color,opacity] duration-200 hover:bg-door-marigold-2 focus-visible:outline-door-marigold disabled:cursor-default disabled:opacity-35 disabled:hover:bg-door-marigold";
  const arrows = (
    <div className="flex gap-3">
      <button type="button" onClick={() => goTo(first - 1)} disabled={atStart} aria-label="Previous reviews" className={arrowClass}>
        <ArrowRight size={18} className="rotate-180" />
      </button>
      <button type="button" onClick={() => goTo(first + 1)} disabled={atEnd} aria-label="More reviews" className={arrowClass}>
        <ArrowRight size={18} />
      </button>
    </div>
  );

  return (
    <section className="overflow-hidden bg-door-wall text-door-paper" aria-labelledby="reviews-heading">
      <div className="mx-auto max-w-[90rem] py-20 lg:py-24">
        <div className="flex items-end justify-between gap-6 px-5 sm:px-8 lg:px-[72px]">
          <h2 id="reviews-heading" className="font-lora">
            <span className="block text-[40px] uppercase leading-[1.02] tracking-[0.03em] text-door-sand sm:text-[54px]">
              Honest Reviews
            </span>
            <span className="mt-2 block text-[24px] italic sm:text-[28px]">by our beloved customers</span>
          </h2>
          <div className="hidden pb-2 sm:block">{arrows}</div>
        </div>

        <div
          ref={railRef}
          role="region"
          aria-label="Customer reviews"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.target as HTMLElement).closest("dialog")) return; // typing in the review form
            const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            goTo(first + step);
          }}
          className="mt-10 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] focus-visible:outline-door-sand sm:mt-[52px] sm:gap-6 sm:scroll-px-8 sm:px-8 lg:scroll-px-[72px] lg:px-[72px] [&::-webkit-scrollbar]:hidden after:w-px after:shrink-0 after:content-['']"
        >
          {reviews.map((r, i) => (
            <Letter key={r.id ?? r.name} review={r} index={i} />
          ))}
          <AddReviewCard />
        </div>

        <div className="mt-6 flex items-center justify-between gap-6 px-5 sm:px-8 lg:px-[72px]">
          <div className="flex items-center gap-0.5">
            {reviews.map((r, i) => (
              <button
                key={r.id ?? r.name}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show review by ${r.name}`}
                aria-current={i === first ? "true" : undefined}
                className="group grid h-6 min-w-[20px] place-items-center rounded-full focus-visible:outline-door-sand"
              >
                <span
                  className={`block h-2 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                    i === first ? "w-7 bg-door-marigold" : "w-2 bg-door-paper/25 group-hover:bg-door-paper/50"
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="sm:hidden">{arrows}</div>
        </div>
      </div>
    </section>
  );
};
