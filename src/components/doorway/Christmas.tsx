/**
 * Seasonal Christmas dressing for the Home page. It switches itself off at
 * midnight India time after 27 December 2026; delete this file and its uses in
 * Home.tsx any time after that.
 */
const CHRISTMAS_ENDS = Date.parse("2026-12-28T00:00:00+05:30");

export const isChristmas = (now = Date.now()) => now < CHRISTMAS_ENDS;

/* ── Fir garland with baubles and lights, hung where the thorana hangs ── */
type Strand = { width: number; swags: number; sag: number };

const Garland = ({ width, swags, sag, className }: Strand & { className: string }) => {
  const span = width / swags;
  const y = (x: number) => {
    const t = (x % span) / span;
    return 14 + sag * 4 * t * (1 - t);
  };
  const xs = (step: number) => Array.from({ length: Math.floor(width / step) }, (_, i) => i * step + step / 2);
  return (
    <svg viewBox={`0 0 ${width} ${sag + 70}`} className={className}>
      {/* needles: short strokes fanning from the cord */}
      {xs(7).map((x, i) => (
        <g key={x} transform={`translate(${x} ${y(x)})`} strokeWidth="2.4" strokeLinecap="round">
          <path d={`M0 0 l${-11 + (i % 3)} ${16 + (i % 5)} M0 0 l${9 - (i % 4)} ${18 - (i % 3)}`} stroke={i % 2 ? "#2F5A22" : "#45772F"} />
          <path d={`M0 0 l${-9 + (i % 4)} ${-9 + (i % 3)} M0 0 l${10 - (i % 3)} ${-7}`} stroke="#3A6A28" />
        </g>
      ))}
      {xs(96).map((x, i) => (
        <g key={x} transform={`translate(${x} ${y(x) + 14})`}>
          <path d="M0 -10 V6" stroke="#C9A24A" strokeWidth="1.5" />
          <circle cy="18" r="13" fill={i % 2 ? "#E39B2D" : "#B3261E"} />
          <rect x="-4" y="2" width="8" height="5" rx="1" fill="#C9A24A" />
          <circle cx="-4" cy="14" r="3" fill="#FBF8F1" opacity="0.55" />
        </g>
      ))}
      {xs(32).map((x) => (
        <g key={x} transform={`translate(${x} ${y(x) + 7})`}>
          <circle r="8" fill="#FFD77A" opacity="0.22" />
          <circle r="3.4" fill="#FFE7A8" />
        </g>
      ))}
    </svg>
  );
};

export const ChristmasGarland = ({ className = "" }: { className?: string }) => (
  <div aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
    <Garland width={720} swags={2} sag={30} className="block h-auto w-full sm:hidden" />
    <Garland width={1440} swags={4} sag={38} className="hidden h-auto w-full sm:block" />
  </div>
);

/* ── Snow lying on top of something ── */
export const SnowCap = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
    <path
      d="M2 20 C0 10 10 6 24 7 C40 2 58 8 76 5 C96 1 112 7 132 5 C150 2 166 7 180 6 C193 6 200 11 198 20 C186 23 176 14 162 17 C148 21 138 13 120 15 C104 17 96 22 80 17 C64 13 54 21 40 18 C24 14 14 24 2 20 Z"
      fill="#F4F6F5"
    />
  </svg>
);

/* ── Low drift along the floor line: flat underneath, running off both edges ── */
export const SnowDrift = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
    <path
      d="M0 22 C60 12 120 14 190 24 C250 32 300 30 370 22 C450 12 520 18 600 28 C680 36 760 32 840 24 C930 14 1010 18 1080 27 C1160 36 1230 26 1300 17 C1360 10 1410 14 1440 19 V40 H0 Z"
      fill="#DCE6E4"
    />
    <path
      d="M0 30 C80 20 150 26 230 32 C320 38 400 26 480 27 C570 28 640 38 730 36 C830 34 900 25 990 28 C1080 31 1150 39 1240 32 C1320 26 1390 24 1440 29 V40 H0 Z"
      fill="#F7F9F8"
    />
  </svg>
);

/* ── Falling snow over the whole page: small uneven grains, thinly spread;
      hidden for reduced motion ── */
const GRAINS = [
  "M2 3 C3 0 8 0 9 2 C10 4 7 5 6 7 C5 10 1 9 1 7 C0 5 1 4 2 3 Z",
  "M1 6 C1 3 4 2 6 2 C9 2 10 5 8 7 C6 8 2 9 1 6 Z",
  "M3 1 C6 0 8 2 7 5 C7 8 5 10 3 9 C1 7 1 3 3 1 Z",
];
const FLAKES = Array.from({ length: 55 }, (_, i) => ({
  left: (i * 37.7) % 100,
  size: 3 + ((i * 5) % 4),
  opacity: 0.4 + ((i * 3) % 5) / 10,
  duration: 14 + ((i * 7) % 13),
  delay: -((i * 13.3) % 27),
  drift: ((i * 29) % 90) - 45,
  spin: (i % 2 ? 1 : -1) * (90 + ((i * 41) % 180)),
}));

export const Snowfall = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden">
    <style>{`@keyframes snow-fall { to { transform: translate(var(--drift), calc(100vh + 20px)) rotate(var(--spin)); } }`}</style>
    {FLAKES.map((f, i) => (
      <svg
        key={i}
        viewBox="0 0 10 10"
        width={f.size}
        height={f.size}
        className="absolute -top-3 fill-white"
        style={
          {
            left: `${f.left}%`,
            opacity: f.opacity,
            "--drift": `${f.drift}px`,
            "--spin": `${f.spin}deg`,
            animation: `snow-fall ${f.duration}s linear ${f.delay}s infinite`,
          } as React.CSSProperties
        }
      >
        <path d={GRAINS[i % GRAINS.length]} />
      </svg>
    ))}
  </div>
);
