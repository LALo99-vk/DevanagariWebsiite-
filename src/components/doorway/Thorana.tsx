import { useMemo } from "react";

/**
 * A mango-leaf thorana (festival garland) strung on a gold cord in shallow
 * swags, with marigold pairs at intervals. Geometry is generated from a fixed
 * seed so every render draws the same garland.
 */

type Options = {
  width: number;
  swags: number;
  sag: number;
  step: number;
  leafLength: number;
  leafWidth: number;
  marigoldEvery: number;
  seed: number;
};

const LEAF_COLOURS = ["#2F5A22", "#3A6A28", "#264C1C", "#45772F"];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(o: Options) {
  const rand = mulberry32(o.seed);
  const top = 8;
  const span = o.width / o.swags;
  const cordY = (x: number) => {
    const t = (x % span) / span;
    return top + o.sag * 4 * t * (1 - t);
  };

  let cord = `M0 ${cordY(0).toFixed(1)}`;
  for (let i = 1; i <= 240; i++) {
    const x = (o.width * i) / 240;
    cord += ` L${x.toFixed(1)} ${cordY(i === 240 ? x - 0.01 : x).toFixed(1)}`;
  }

  const leaves: { x: number; y: number; angle: number; d: string; fill: string; rib: number }[] = [];
  const marigolds: { x: number; y: number }[] = [];
  const count = Math.floor(o.width / o.step);
  for (let i = 0; i <= count; i++) {
    const x = i * o.step + o.step / 2;
    const y = cordY(x);
    const jitter = rand();
    if (i % o.marigoldEvery === 0) {
      marigolds.push({ x, y });
      continue;
    }
    const t = (x % span) / span;
    const slope = (o.sag * 4 * (1 - 2 * t)) / span;
    const angle = (Math.atan(slope) * 180) / Math.PI * 0.6 + (jitter * 14 - 7);
    const L = o.leafLength * (0.86 + rand() * 0.22);
    const w = o.leafWidth * (0.9 + rand() * 0.15);
    const d = `M0 0 C ${(w * 0.62).toFixed(1)} ${(L * 0.18).toFixed(1)}, ${(w * 0.55).toFixed(1)} ${(L * 0.68).toFixed(1)}, 0 ${L.toFixed(1)} C ${(-w * 0.55).toFixed(1)} ${(L * 0.68).toFixed(1)}, ${(-w * 0.62).toFixed(1)} ${(L * 0.18).toFixed(1)}, 0 0 Z`;
    leaves.push({ x, y, angle, d, fill: LEAF_COLOURS[Math.floor(rand() * LEAF_COLOURS.length)], rib: L * 0.9 });
  }
  const height = top + o.sag + o.leafLength * 1.1 + 24;
  return { cord, leaves, marigolds, height };
}

const Garland = ({ options, className }: { options: Options; className?: string }) => {
  const g = useMemo(() => build(options), [options]);
  return (
    <svg
      viewBox={`0 0 ${options.width} ${g.height.toFixed(0)}`}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={g.cord} fill="none" stroke="#C9A24A" strokeWidth={2} />
      {g.leaves.map((leaf, i) => (
        <g key={i} transform={`translate(${leaf.x.toFixed(1)} ${leaf.y.toFixed(1)}) rotate(${leaf.angle.toFixed(1)})`}>
          <path d={leaf.d} fill={leaf.fill} />
          <path d={`M0 3 L0 ${leaf.rib.toFixed(1)}`} stroke="#7FA45A" strokeWidth={1} opacity={0.55} />
        </g>
      ))}
      {g.marigolds.map((m, i) => (
        <g key={i}>
          <g transform={`translate(${m.x.toFixed(1)} ${(m.y + 12).toFixed(1)})`}>
            <circle r={13} fill="#D9851E" />
            <circle r={10} fill="#E89B2C" />
            <circle r={6.5} fill="#F2B544" />
            <circle r={3} fill="#C9721A" />
          </g>
          <g transform={`translate(${m.x.toFixed(1)} ${(m.y + 36).toFixed(1)})`}>
            <circle r={10} fill="#D9851E" />
            <circle r={7} fill="#EBA332" />
            <circle r={3} fill="#C9721A" />
          </g>
        </g>
      ))}
    </svg>
  );
};

const WIDE: Options = { width: 1440, swags: 4, sag: 38, step: 30, leafLength: 74, leafWidth: 24, marigoldEvery: 6, seed: 3 };
const NARROW: Options = { width: 720, swags: 2, sag: 30, step: 30, leafLength: 70, leafWidth: 24, marigoldEvery: 6, seed: 7 };
const SHORT: Options = { width: 1440, swags: 6, sag: 22, step: 26, leafLength: 52, leafWidth: 18, marigoldEvery: 7, seed: 11 };
const SHORT_NARROW: Options = { width: 720, swags: 3, sag: 18, step: 26, leafLength: 50, leafWidth: 18, marigoldEvery: 7, seed: 13 };

/** Full-width garland. `size="short"` is the lighter strand used on inner pages. */
export const Thorana = ({ size = "full", className = "" }: { size?: "full" | "short"; className?: string }) => (
  <div className={`pointer-events-none select-none ${className}`}>
    <Garland options={size === "full" ? NARROW : SHORT_NARROW} className="block h-auto w-full sm:hidden" />
    <Garland options={size === "full" ? WIDE : SHORT} className="hidden h-auto w-full sm:block" />
  </div>
);

/** The rice-flour scallop line drawn on the courtyard floor. */
export const RiceLine = ({ className = "", colour = "#FBF6EA" }: { className?: string; colour?: string }) => (
  <svg className={`block h-[30px] w-full ${className}`} aria-hidden="true" focusable="false">
    <defs>
      <pattern id={`rice-${colour.slice(1)}`} width="48" height="30" patternUnits="userSpaceOnUse">
        <path d="M0 15 Q12 0 24 15 Q36 30 48 15" fill="none" stroke={colour} strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="4" r="2.2" fill={colour} />
        <circle cx="0" cy="26" r="2.2" fill={colour} />
        <circle cx="48" cy="26" r="2.2" fill={colour} />
      </pattern>
    </defs>
    <rect width="100%" height="30" fill={`url(#rice-${colour.slice(1)})`} />
  </svg>
);

/**
 * A rice-flour kolam drawn on the courtyard floor, seen in perspective, for a
 * pack to stand on: dotted outer ring, eight petals, an inner ring and a centre.
 */
export const FloorKolam = ({ className = "", colour = "#FBF6EA" }: { className?: string; colour?: string }) => {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  const dots = Array.from({ length: 32 }, (_, i) => (i * 360) / 32);
  return (
    <svg viewBox="0 0 200 64" className={className} aria-hidden="true" focusable="false">
      <g transform="translate(100 32) scale(1 0.3)" fill="none" stroke={colour} strokeLinecap="round">
        <circle r="84" strokeWidth="1.6" />
        {petals.map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M0 -40 C 14 -52, 14 -70, 0 -80 C -14 -70, -14 -52, 0 -40 Z"
            strokeWidth="1.6"
          />
        ))}
        {petals.map((a) => (
          <circle key={`d${a}`} transform={`rotate(${a + 22.5}) translate(0 -66)`} r="2.6" fill={colour} stroke="none" />
        ))}
        <circle r="40" strokeWidth="1.6" />
        <circle r="30" strokeWidth="1.2" strokeDasharray="3 5" />
        {dots.map((a) => (
          <circle key={`o${a}`} transform={`rotate(${a}) translate(0 -92)`} r="2.4" fill={colour} stroke="none" />
        ))}
      </g>
    </svg>
  );
};
