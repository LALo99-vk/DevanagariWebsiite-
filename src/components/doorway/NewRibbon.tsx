/**
 * "New Arrival" as a swallowtail ribbon: a marigold band with notched ends and a
 * darker fold behind each end, like a festival banner. Scales with its font size.
 */
export const NewRibbon = ({ className = "", style }: { className?: string; style?: React.CSSProperties }) => (
  <span className={`relative inline-flex items-center ${className}`} style={style}>
    <svg aria-hidden="true" viewBox="0 0 200 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
      {/* folds behind the ends */}
      <path d="M8 8 L-14 8 L-4 22 L-14 36 L18 36 Z" fill="#B5731B" />
      <path d="M192 8 L214 8 L204 22 L214 36 L182 36 Z" fill="#B5731B" />
      {/* the band */}
      <path d="M6 2 L194 2 L188 20 L194 38 L6 38 L12 20 Z" fill="#E39B2D" />
      <path d="M14 7 L186 7" stroke="#0C2611" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
      <path d="M14 33 L186 33" stroke="#0C2611" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
    </svg>
    <span className="relative px-[1.5em] py-[0.42em] font-sans font-bold uppercase leading-none tracking-[0.16em] text-door-ink">
      New Arrival
    </span>
  </span>
);
