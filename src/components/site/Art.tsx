/* Decorative backdrops for the public site (pure SVG, no external images). */

/** Evening city skyline over hills, used behind dark bands. */
export function SkylineBackdrop({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#E9B526" stopOpacity="0.55" />
          <stop offset="1" stopColor="#E9B526" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="1120" cy="170" r="190" fill="url(#sun)" />
      <circle cx="1120" cy="170" r="62" fill="#E9B526" opacity="0.22" />
      {/* far hills */}
      <path d="M0 300 C 180 240 330 270 480 250 S 820 200 980 240 S 1300 220 1440 250 V420 H0Z" fill="#0A4029" opacity="0.7" />
      {/* skyline */}
      <g fill="#0B3A26" opacity="0.95">
        <rect x="80" y="230" width="46" height="190" />
        <rect x="132" y="200" width="34" height="220" />
        <rect x="172" y="250" width="60" height="170" />
        <rect x="560" y="210" width="40" height="210" />
        <rect x="606" y="170" width="28" height="250" />
        <rect x="640" y="236" width="58" height="184" />
        <rect x="900" y="190" width="44" height="230" />
        <rect x="950" y="150" width="30" height="270" />
        <polygon points="950,150 965,118 980,150" />
        <rect x="986" y="226" width="64" height="194" />
        <rect x="1240" y="214" width="52" height="206" />
        <rect x="1298" y="244" width="40" height="176" />
      </g>
      <g fill="#E9B526" opacity="0.5">
        {[[92, 250], [104, 280], [140, 222], [146, 262], [186, 274], [570, 236], [614, 196], [616, 236], [652, 260], [912, 214], [958, 178], [962, 220], [1000, 250], [1252, 240], [1308, 270]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="6" height="8" rx="1" />
        ))}
      </g>
      {/* near hills */}
      <path d="M0 360 C 240 310 420 350 640 330 S 1000 300 1200 330 S 1380 320 1440 330 V420 H0Z" fill="#062F1E" />
    </svg>
  );
}

/** Soft waves + coins, used behind light sections. */
export function WavesBackdrop({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 1440 360" preserveAspectRatio="none" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M0 220 C 260 140 520 300 760 220 S 1200 120 1440 200 V360 H0Z" fill="#E6F0EA" opacity="0.7" />
      <path d="M0 270 C 300 210 560 330 820 270 S 1240 200 1440 250 V360 H0Z" fill="#DCEBE2" opacity="0.6" />
      <g fill="none" stroke="#E9B526" strokeOpacity="0.35" strokeWidth="2">
        <circle cx="1180" cy="90" r="26" />
        <circle cx="1230" cy="130" r="16" />
        <circle cx="210" cy="120" r="20" />
      </g>
    </svg>
  );
}

/** Repeating MoMo-ish dots pattern (CSS background). */
export const dotPattern = {
  backgroundImage: "radial-gradient(rgba(13,92,58,.10) 1.2px, transparent 1.2px)",
  backgroundSize: "22px 22px",
} as const;
