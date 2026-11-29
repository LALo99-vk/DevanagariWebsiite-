import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Star } from "lucide-react";
import logoBadge from "../assets/logo-badge.webp";
import stones from "../assets/home/stones.webp";
import ennegayiBack from "../assets/packs/ennegayi-premix-back.webp";
import { Thorana, RiceLine } from "../components/doorway/Thorana";
import { NewRibbon } from "../components/doorway/NewRibbon";
import { PACKS, PRODUCT_LINES, packKeyFor, formatRupees, formatWeight, type PackKey } from "../data/packs";
import { visibleReviews } from "../data/reviews";
import { SectionRangoli } from "../components/Rangoli";
import { supabase } from "../lib/supabaseClient";

/*
 * The hero scene is drawn on a 900 x 600 unit board (the stones photo is 900
 * units wide). --sw is the board's rendered width and --u one unit, so every
 * part of the scene scales together. The wall/floor horizon sits at 82.3% of
 * the board's height (above every stone's base), so the board hangs 0.118 x --sw below the wall.
 */
const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

type ScenePack = {
  key: PackKey;
  x: number; // centre, units
  base: number; // where the pouch stands: inside its stone's flat top, units from top
  height: number; // units (the whole image, transparent margin included)
  leader: number; // callout leader length, units
};

// Each pack image has a transparent strip under the pouch; the pouch's own bottom
// must land on the stone, so the image is dropped by that strip.
const PACK_BOTTOM_PAD: Record<PackKey, number> = {
  "health-200": 0.052,
  "health-500": 0.052,
  "health-1000": 0.046,
  "ennegayi-100": 0.052,
};

// bases measured from the stones image: about two thirds of the way into each top face
const SCENE: ScenePack[] = [
  { key: "health-500", x: 160, base: 524, height: 240, leader: 50 },
  { key: "health-1000", x: 353, base: 446, height: 310, leader: 34 },
  { key: "ennegayi-100", x: 780, base: 421, height: 300, leader: 16 },
  { key: "health-200", x: 575, base: 517, height: 200, leader: 50 },
];

type Prices = Partial<Record<PackKey, { price: number; size: string }>>;

function usePackPrices() {
  const [prices, setPrices] = useState<Prices>({});
  useEffect(() => {
    let alive = true;
    supabase
      .from("products")
      .select("name, weight, price")
      .then(({ data }) => {
        if (!alive || !data) return;
        const next: Prices = {};
        for (const row of data) {
          const key = packKeyFor(row);
          if (key && next[key] === undefined) {
            next[key] = { price: Number(row.price), size: formatWeight(row.weight) || PACKS[key].size };
          }
        }
        setPrices(next);
      });
    return () => {
      alive = false;
    };
  }, []);
  return prices;
}

const unit = (n: number, min?: number) =>
  min ? `max(${min}px, calc(var(--u) * ${n}))` : `calc(var(--u) * ${n})`;

const HeroScene = ({ prices }: { prices: Prices }) => (
  <div
    className="relative aspect-[3/2] w-[var(--sw)] [--u:calc(var(--sw)/900)]"
    style={{ marginBottom: "calc(var(--sw) * -0.118)" }}
  >
    <img
      src={stones}
      alt=""
      className="absolute left-0 w-full"
      style={{ top: pct(388, 600) }}
      width={900}
      height={227}
    />
    {SCENE.map((p) => {
      const pack = PACKS[p.key];
      const price = prices[p.key]?.price;
      const size = prices[p.key]?.size || pack.size;
      return (
        <Link
          key={p.key}
          to={`/shop#${p.key}`}
          className="group absolute -translate-x-1/2 rounded-md outline-offset-8"
          style={{
            left: pct(p.x, 900),
            bottom: pct(600 - p.base - PACK_BOTTOM_PAD[p.key] * p.height, 600),
            height: pct(p.height, 600),
          }}
          aria-label={`${pack.label} ${size}${price !== undefined ? `, MRP ${formatRupees(price)}` : ""}`}
        >
          {/* contact shadow where the pouch stands on the stone */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 w-[78%] -translate-x-1/2 translate-y-1/2 rounded-[50%] transition-[opacity,transform] duration-300 ease-out motion-safe:group-hover:scale-90 motion-safe:group-hover:opacity-60"
            style={{
              bottom: `${PACK_BOTTOM_PAD[p.key] * 100}%`,
              height: unit(16),
              background: "radial-gradient(closest-side, rgba(38,24,8,0.62), rgba(38,24,8,0.28) 55%, transparent)",
            }}
          />
          <img
            src={pack.image}
            alt=""
            className="relative h-full w-auto max-w-none transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-[calc(var(--u)*10)] motion-safe:group-focus-visible:-translate-y-[calc(var(--u)*10)]"
          />
          {/* callout on its leader line; md and up (phones get the legend below) */}
          <span
            className="pointer-events-none absolute bottom-full left-1/2 hidden -translate-x-1/2 flex-col items-center text-center md:flex"
            style={{ paddingBottom: unit(8) }}
          >
            {pack.isNew && <NewRibbon className="mb-3" style={{ fontSize: unit(12, 10) }} />}
            <span
              className="whitespace-nowrap font-lora font-medium text-door-sand transition-colors duration-200 group-hover:text-door-marigold-2"
              style={{ fontSize: unit(18, 12) }}
            >
              {pack.label} {size}
            </span>
            {price !== undefined && (
              <span
                className="whitespace-nowrap font-lora tabular-nums text-door-paper"
                style={{ fontSize: unit(15, 11) }}
              >
                MRP {formatRupees(price)}
              </span>
            )}
            <span
              className="mt-2 w-px bg-door-sand/70 transition-colors duration-200 group-hover:bg-door-marigold"
              style={{ height: unit(p.leader) }}
            />
          </span>
        </Link>
      );
    })}
  </div>
);

const Stars = ({ value, size = 18 }: { value: number; size?: number }) => (
  <span className="inline-flex items-center gap-0.5" aria-hidden="true">
    {[0, 1, 2, 3, 4].map((i) => {
      const fill = Math.max(0, Math.min(1, value - i));
      return (
        <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
          <Star size={size} strokeWidth={1.4} className="absolute inset-0 text-door-marigold" />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
            <Star size={size} strokeWidth={1.4} className="fill-door-marigold text-door-marigold" />
          </span>
        </span>
      );
    })}
  </span>
);

const REVIEW_INTERVAL_MS = 7000;

const Reviews = () => {
  const [active, setActive] = useState(0);
  const [holding, setHolding] = useState(false); // pointer over or focus inside
  const [reduceMotion, setReduceMotion] = useState(false);
  const count = visibleReviews.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const playing = count > 1 && !holding && !reduceMotion;

  // advance on a timer; it restarts whenever the review changes (arrows included)
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setActive((i) => (i + 1) % count), REVIEW_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [playing, active, count]);

  if (count === 0) return null;
  const average = visibleReviews.reduce((s, r) => s + r.rating, 0) / count;
  const go = (i: number) => setActive((i + count) % count);
  return (
    <section
      className="relative overflow-hidden bg-door-wall text-door-paper"
      aria-labelledby="reviews-heading"
      onPointerEnter={() => setHolding(true)}
      onPointerLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHolding(false);
      }}
    >
      {/* phones: a smaller, brighter rangoli tucked into the corner, clear of the heading */}
      <SectionRangoli
        className="-right-32 -top-28 h-[18rem] w-[18rem] sm:-right-32 sm:-top-32 sm:h-[26rem] sm:w-[26rem]"
        tone="text-gold-300/[0.85] sm:text-gold-400/[0.42]"
      />
      <div className="relative mx-auto grid max-w-[90rem] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-[72px] lg:py-28">
        <div className="lg:col-span-4">
          <h2 id="reviews-heading">
            <span className="block text-[40px] uppercase leading-[1.02] tracking-[0.03em] text-door-sand sm:text-[54px]">
              Honest
              <br className="hidden lg:block" /> Reviews
            </span>
            <span className="mt-2 block text-[24px] italic sm:text-[28px]">by our beloved customers</span>
          </h2>
          <p className="mt-8 flex items-center gap-4">
            <span className="text-[56px] leading-none tabular-nums text-door-marigold-2">{average.toFixed(1)}</span>
            <span>
              <Stars value={average} size={22} />
              <span className="mt-1 block font-sans text-[13px] text-door-paper/70">
                from {count} {count === 1 ? "review" : "reviews"}
              </span>
            </span>
          </p>
        </div>

        <div className="lg:col-span-8">
          {/* the review on stage: every review sits in the same grid cell, so the box is as
              tall as the longest one and nothing below it moves; the active one cross-fades in */}
          <div className="relative" aria-live={playing ? "off" : "polite"}>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-1 -top-10 select-none text-[150px] leading-none text-door-marigold/80 sm:-left-3 sm:-top-14 sm:text-[190px]"
            >
              “
            </span>
            <div className="grid">
              {visibleReviews.map((review, i) => {
                const on = i === Math.min(active, count - 1);
                return (
                  <figure
                    key={review.name}
                    aria-hidden={!on}
                    className={`col-start-1 row-start-1 transition-[opacity,transform,filter,visibility] ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none ${
                      // the old review leaves quickly, the next one arrives just after it
                      on
                        ? "visible translate-y-0 opacity-100 blur-0 delay-[280ms] duration-[900ms]"
                        : "invisible -translate-y-1 opacity-0 blur-[3px] delay-0 duration-[380ms]"
                    }`}
                  >
                    <blockquote className="relative pt-12 text-[23px] italic leading-[1.45] sm:pt-14 sm:text-[30px]">
                      {review.text}
                    </blockquote>
                    <figcaption className="mt-7 flex flex-wrap items-end gap-x-6 gap-y-2">
                      <span className="font-script text-[52px] leading-[0.8] text-door-sand sm:text-[60px]">{review.name}</span>
                      <span className="flex items-center gap-2 pb-1">
                        <Stars value={review.rating} size={16} />
                        <span className="font-sans text-[13px] font-semibold tabular-nums text-door-paper/80">{review.rating}</span>
                        {review.product && (
                          <span className="ml-2 rounded-full border border-door-sand/40 px-2.5 py-0.5 font-sans text-[12px] font-semibold text-door-sand">
                            {review.product}
                          </span>
                        )}
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>

          {count > 1 && (
            <div className="mt-10 flex gap-3">
              <button type="button" onClick={() => go(active - 1)} aria-label="Previous review" className="grid h-11 w-11 place-items-center rounded-full border border-door-paper/30 text-door-paper/85 transition-colors hover:border-door-sand hover:text-door-sand focus-visible:outline-door-sand">
                <ArrowRight size={17} className="rotate-180" />
              </button>
              <button type="button" onClick={() => go(active + 1)} aria-label="Next review" className="grid h-11 w-11 place-items-center rounded-full border border-door-paper/30 text-door-paper/85 transition-colors hover:border-door-sand hover:text-door-sand focus-visible:outline-door-sand">
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const NewArrivalSeal = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
    <defs>
      <path id="seal-ring" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
    </defs>
    <circle cx="60" cy="60" r="58" fill="#E39B2D" />
    <circle cx="60" cy="60" r="52" fill="none" stroke="#0C2611" strokeWidth="1" strokeDasharray="2 3" />
    <text fill="#0C2611" fontFamily="Lora, Georgia, serif" fontSize="12.5" fontWeight="700" letterSpacing="2.6">
      <textPath href="#seal-ring">NEW ARRIVAL · NEW ARRIVAL ·</textPath>
    </text>
    <path
      d="M60 44 l4.4 9.6 10.4 1.1 -7.8 7 2.3 10.3 -9.3-5.3 -9.3 5.3 2.3-10.3 -7.8-7 10.4-1.1z"
      fill="#0C2611"
    />
  </svg>
);

const btnMarigold =
  "group inline-flex items-center justify-center gap-2.5 rounded-full bg-door-marigold px-8 py-4 font-lora text-[17px] font-semibold text-door-ink transition-colors duration-200 hover:bg-door-marigold-2 active:bg-[#D18A1F] focus-visible:outline-door-marigold";
const btnInk =
  "group inline-flex items-center justify-center gap-2.5 rounded-full bg-door-ink px-8 py-4 font-lora text-[17px] font-semibold text-door-rice transition-colors duration-200 hover:bg-door-wall-2 focus-visible:outline-door-ink";

const Arrow = () => (
  <ArrowRight size={18} className="transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
);

const Home = () => {
  const prices = usePackPrices();
  const ennegayi = prices["ennegayi-100"];

  return (
    <div
      className="bg-door-sand font-lora text-door-ink [--sw:100vw] sm:[--sw:calc(100vw-64px)] md:[--sw:min(760px,calc(100vw-64px))] xl:[--sw:min(900px,58vw)]"
      style={{ "--wall-min": "clamp(600px, calc(100svh - 230px), 690px)" } as CSSProperties}
    >
      {/* ───────── The doorway: green wall, thorana, packs on the threshold ───────── */}
      <section className="relative z-10 bg-door-wall pt-16 md:pt-24 text-door-paper">
        <Thorana className="absolute inset-x-0 top-16 md:top-24" />
        <div className="relative mx-auto flex max-w-[90rem] flex-col px-5 sm:px-8 lg:px-[72px] xl:min-h-[var(--wall-min)] xl:flex-row xl:items-center">
          <div className="relative z-10 pb-6 pt-[27vw] sm:pb-12 sm:pt-36 xl:w-[30rem] xl:shrink-0 xl:pb-24 xl:pt-36">
            {/* on phones the logo is in the navbar instead */}
            <img
              src={logoBadge}
              alt="Devanagari"
              width={600}
              height={275}
              className="hidden w-[200px] md:block"
            />
            <h1 className="md:mt-9">
              <span className="block text-[44px] uppercase leading-[1.02] tracking-[0.03em] text-door-sand sm:text-[58px]">
                Celebrating
                <br />
                Flavours
              </span>
              <span className="mt-3 block text-[26px] italic text-door-paper sm:text-[30px]">
                that bring us Together
              </span>
            </h1>
            <p className="mt-3 font-script text-[54px] leading-none text-door-paper sm:mt-4 sm:text-[62px]">
              Sree Shivani Foods
            </p>
            <Link to="/shop" className={`${btnMarigold} mt-8 w-full sm:w-auto`}>
              Shop now
              <Arrow />
            </Link>
          </div>

          <div className="-mx-5 -mt-8 flex justify-center sm:mx-0 sm:mt-0 xl:absolute xl:bottom-0 xl:right-[72px] xl:block">
            <HeroScene prices={prices} />
          </div>
        </div>
      </section>

      {/* ───────── The courtyard floor: A Journey Built on Trust ───────── */}
      <section className="relative" style={{ paddingTop: "calc(var(--sw) * 0.118 + 28px)" }}>
        {/* phones: the callouts become a legend under the scene */}
        <ul className="mx-auto grid max-w-md grid-cols-2 gap-x-6 gap-y-3 px-5 pb-8 pt-2 md:hidden">
          {(["health-500", "health-1000", "health-200", "ennegayi-100"] as PackKey[]).map((key) => (
            <li key={key}>
              <Link to={`/shop#${key}`} className="block">
                <span className="block text-[15px] font-semibold leading-tight">
                  {PACKS[key].label} {prices[key]?.size || PACKS[key].size}
                </span>
                {prices[key] && (
                  <span className="text-[14px] tabular-nums text-door-sand-ink">
                    MRP {formatRupees(prices[key]!.price)}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <RiceLine />
        <div className="mx-auto grid max-w-[90rem] gap-8 px-5 pb-24 pt-14 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-[72px] lg:pb-28 lg:pt-20">
          <h2 className="text-[40px] leading-[1.06] sm:text-[52px] lg:col-span-5">
            A Journey
            <span className="block italic text-door-leaf">Built on Trust</span>
          </h2>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-3">
            <p className="max-w-[36ch] text-[19px] leading-[1.7] sm:text-[21px]">
              Since 2025, we've been growing organically through a promise of
              quality and trust, reaching new households every day. Every
              returning customer and repeat order inspires us to keep delivering
              the goodness you deserve.
            </p>
            <p className="mt-6 font-script text-[44px] leading-none text-door-sand-ink">
              Sree Shivani Foods
            </p>
          </div>
        </div>
      </section>

      {/* ───────── New arrival: Ennegayi Premix ───────── */}
      <section className="overflow-hidden bg-door-sage" aria-labelledby="new-heading">
        <div className="mx-auto grid max-w-[90rem] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-[72px] lg:py-24">
          <div className="relative mx-auto h-[360px] w-[300px] sm:h-[440px] sm:w-[380px] lg:col-span-5 lg:mx-0">
            <img
              src={ennegayiBack}
              alt="Back of the Ennegayi Premix pack"
              loading="lazy"
              className="absolute right-0 top-2 h-[86%] w-auto rotate-[7deg]"
            />
            <img
              src={PACKS["ennegayi-100"].image}
              alt="Devanagari Ennegayi Premix pack"
              loading="lazy"
              className="absolute bottom-0 left-0 h-[92%] w-auto -rotate-[4deg]"
            />
            <NewArrivalSeal className="absolute -left-2 top-0 w-[92px] sm:w-[112px]" />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 id="new-heading" className="text-[34px] leading-[1.12] sm:text-[44px]">
              Devanagari introduces a{" "}
              <span className="italic text-door-rice">Never Before Product</span>
            </h2>
            <div className="mt-9 flex items-end justify-between gap-6 border-t border-door-ink/25 pt-6">
              <div>
                <p className="text-[25px] font-semibold leading-tight sm:text-[30px]">Ennegayi Premix</p>
                <p className="mt-1 font-sans text-[15px]">{ennegayi?.size || "100 g"} pack</p>
              </div>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {PRODUCT_LINES.ennegayi.promises.map((promise) => (
                <li
                  key={promise}
                  className="inline-flex items-center gap-2 rounded-full bg-door-rice/60 py-1.5 pl-1.5 pr-4 font-sans text-[14px] font-semibold"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-door-ink text-door-rice">
                    <Check size={13} strokeWidth={2.8} />
                  </span>
                  {promise}
                </li>
              ))}
            </ul>
            <Link to="/shop#ennegayi-100" className={`${btnInk} mt-8`}>
              Shop Ennegayi Premix
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <Reviews />

      {/* ───────── Close: back on the floor ───────── */}
      <section className="pb-24 pt-10 text-center lg:pb-28">
        <RiceLine />
        <div className="mx-auto max-w-[90rem] px-5 pt-16 sm:px-8">
          <h2 className="text-[36px] leading-[1.1] sm:text-[48px]">
            Free Delivery <span className="italic text-door-leaf">across India</span>
          </h2>
          <p className="mt-3 text-[19px] sm:text-[21px]">on an order value above ₹999</p>
          <Link to="/shop" className={`${btnInk} mt-9`}>
            Shop now
            <Arrow />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
