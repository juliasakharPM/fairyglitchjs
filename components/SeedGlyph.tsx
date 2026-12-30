import { seededRandom, hashString } from "@/lib/reality";

const DEFAULT_PALETTE = ["#C9D8FF", "#8EA2D9", "#E11D48", "#F4F6FA"];

type SeedGlyphProps = {
  seed: string;
  palette?: string[];
  className?: string;
};

/**
 * Лёгкий детерминированный SVG-глиф для карточек «созвездия»:
 * тот же seed — тот же рисунок. Не использует canvas и не грузит CPU.
 */
export default function SeedGlyph({ seed, palette, className }: SeedGlyphProps) {
  const colors = palette && palette.length >= 3 ? palette : DEFAULT_PALETTE;
  const rng = seededRandom(`glyph:${seed}`);
  const nodeCount = 7;
  const nodes = Array.from({ length: nodeCount }, () => ({
    x: 14 + rng() * 172,
    y: 14 + rng() * 92,
    r: 1.4 + rng() * 2.6,
    color: Math.floor(rng() * colors.length),
  }));
  const orbit = 34 + (hashString(seed) % 26);
  const ribbonY = 40 + (hashString(`${seed}:y`) % 40);

  const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    lines.push({
      x1: nodes[i].x,
      y1: nodes[i].y,
      x2: nodes[i + 1].x,
      y2: nodes[i + 1].y,
    });
  }

  return (
    <svg
      viewBox="0 0 200 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={`block size-full ${className ?? ""}`}
    >
      <rect width="200" height="120" fill="#07080c" />
      <defs>
        <radialGradient id={`glyph-glow-${hashString(seed)}`} cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor={colors[0]} stopOpacity="0.35" />
          <stop offset="55%" stopColor={colors[1]} stopOpacity="0.1" />
          <stop offset="100%" stopColor="#050507" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="120" fill={`url(#glyph-glow-${hashString(seed)})`} />

      <circle
        cx={70 + (hashString(`${seed}:cx`) % 60)}
        cy={54 + (hashString(`${seed}:cy`) % 22)}
        r={orbit}
        fill="none"
        stroke={colors[0]}
        strokeOpacity="0.16"
        strokeWidth="0.8"
      />

      <path
        d={`M -10 ${ribbonY} C 40 ${ribbonY - 26}, 80 ${ribbonY + 22}, 120 ${ribbonY - 6} S 180 ${ribbonY + 12}, 220 ${ribbonY - 14}`}
        fill="none"
        stroke={colors[2]}
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />

      {lines.map((line, index) => (
        <line
          key={index}
          {...line}
          stroke={colors[0]}
          strokeOpacity="0.22"
          strokeWidth="0.7"
        />
      ))}

      {nodes.map((node, index) => (
        <circle
          key={index}
          cx={node.x}
          cy={node.y}
          r={node.r}
          fill={colors[node.color]}
          fillOpacity={0.5 + (index % 3) * 0.15}
        />
      ))}
    </svg>
  );
}
