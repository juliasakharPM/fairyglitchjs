import type { CSSProperties } from "react";

/**
 * Серебристые полупрозрачные волны-ленты вокруг надписи FAIRYGLITCH.JS на плеере.
 * SVG 800×500 (16:10) с preserveAspectRatio="slice" ложится на обложку og-cover:
 * надпись на картинке оказывается на y≈46% кадра и на десктопе, и на мобильном.
 * Все формы детерминированы и считаются один раз на модуле — гидратация совпадает.
 */

const VIEW_W = 800;
const VIEW_H = 500;
/** Ленты шире кадра, чтобы при сдвиге анимации не было видно краёв. */
const X0 = -180;
const X1 = 980;
const STEP = 44;

type Tone = "halo" | "snow" | "crimson";
type Motion = "a" | "b" | "c";

type CurveSpec = {
  baseY: number;
  amplitude: number;
  wavelength: number;
  phase: number;
};

type RibbonSpec = CurveSpec & {
  thickness: number;
  opacity: number;
  tilt: number;
  tone: Tone;
  motion: Motion;
  duration: number;
  delay: number;
  edge: boolean;
};

type FilamentSpec = CurveSpec & {
  width: number;
  opacity: number;
  tilt: number;
  motion: Motion;
  duration: number;
  delay: number;
  glowDuration: number;
  glowDelay: number;
};

function curveY(spec: CurveSpec, x: number): number {
  const k = (Math.PI * 2) / spec.wavelength;
  return (
    spec.baseY +
    spec.amplitude * Math.sin(k * x + spec.phase) +
    spec.amplitude * 0.36 * Math.sin(k * 0.47 * x + spec.phase * 2.3 + 0.7)
  );
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function smoothThrough(points: Array<[number, number]>): string {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = round(p1[0] + (p2[0] - p0[0]) / 6);
    const c1y = round(p1[1] + (p2[1] - p0[1]) / 6);
    const c2x = round(p2[0] - (p3[0] - p1[0]) / 6);
    const c2y = round(p2[1] - (p3[1] - p1[1]) / 6);
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${round(p2[0])} ${round(p2[1])}`;
  }
  return d;
}

function linePath(spec: CurveSpec): string {
  const pts: Array<[number, number]> = [];
  for (let x = X0; x <= X1; x += STEP) {
    pts.push([x, curveY(spec, x)]);
  }
  return `M ${X0} ${round(pts[0][1])}${smoothThrough(pts)}`;
}

/** Замкнутая «шёлковая» лента: толщина плавно сходит на нет к краям. */
function ribbonPaths(spec: RibbonSpec): { body: string; edge: string } {
  const top: Array<[number, number]> = [];
  const bottom: Array<[number, number]> = [];
  for (let x = X0; x <= X1; x += STEP) {
    const u = (x - X0) / (X1 - X0);
    const pinch = 0.16 + 0.84 * Math.pow(Math.sin(Math.PI * u), 0.85);
    const half = spec.thickness * pinch * 0.5;
    const y = curveY(spec, x);
    top.push([x, y - half * 0.84]);
    bottom.push([x, y + half * 1.16]);
  }
  const bottomRev = [...bottom].reverse();
  const body =
    `M ${X0} ${round(top[0][1])}` +
    smoothThrough(top) +
    ` L ${X1} ${round(bottomRev[0][1])}` +
    smoothThrough(bottomRev) +
    " Z";
  const edge = `M ${X0} ${round(top[0][1])}${smoothThrough(top)}`;
  return { body, edge };
}

const RIBBONS: RibbonSpec[] = [
  {
    baseY: 168,
    amplitude: 18,
    wavelength: 430,
    phase: 0.5,
    thickness: 38,
    opacity: 0.34,
    tilt: -4,
    tone: "halo",
    motion: "a",
    duration: 12,
    delay: -3,
    edge: true,
  },
  {
    baseY: 208,
    amplitude: 8,
    wavelength: 330,
    phase: 1.1,
    thickness: 16,
    opacity: 0.22,
    tilt: -1.5,
    tone: "snow",
    motion: "c",
    duration: 9,
    delay: -1,
    edge: true,
  },
  {
    baseY: 312,
    amplitude: 26,
    wavelength: 480,
    phase: 2.4,
    thickness: 48,
    opacity: 0.34,
    tilt: 3.5,
    tone: "halo",
    motion: "b",
    duration: 14,
    delay: -5,
    edge: true,
  },
  {
    baseY: 394,
    amplitude: 26,
    wavelength: 400,
    phase: 0.9,
    thickness: 58,
    opacity: 0.28,
    tilt: 6,
    tone: "halo",
    motion: "a",
    duration: 16,
    delay: -8,
    edge: false,
  },
  {
    baseY: 292,
    amplitude: 18,
    wavelength: 350,
    phase: 1.7,
    thickness: 7,
    opacity: 0.55,
    tilt: -2.5,
    tone: "crimson",
    motion: "b",
    duration: 10,
    delay: -2,
    edge: false,
  },
];

const FILAMENTS: FilamentSpec[] = [
  {
    baseY: 192,
    amplitude: 16,
    wavelength: 350,
    phase: 0.2,
    width: 1.3,
    opacity: 0.85,
    tilt: -3,
    motion: "a",
    duration: 11,
    delay: -2,
    glowDuration: 3.8,
    glowDelay: -0.6,
  },
  {
    baseY: 284,
    amplitude: 22,
    wavelength: 400,
    phase: 1.9,
    width: 1.2,
    opacity: 0.78,
    tilt: 3,
    motion: "b",
    duration: 13,
    delay: -4,
    glowDuration: 4.4,
    glowDelay: -1.8,
  },
  {
    baseY: 340,
    amplitude: 26,
    wavelength: 440,
    phase: 3.1,
    width: 1.1,
    opacity: 0.65,
    tilt: 5,
    motion: "a",
    duration: 15,
    delay: -6,
    glowDuration: 4.8,
    glowDelay: -2.6,
  },
];

const RIBBON_PATHS = RIBBONS.map((spec) => ({ spec, ...ribbonPaths(spec) }));
const FILAMENT_PATHS = FILAMENTS.map((spec) => ({ spec, d: linePath(spec) }));

const TONE_GRADIENT: Record<Tone, string> = {
  halo: "fg-wave-silk-halo",
  snow: "fg-wave-silk-snow",
  crimson: "fg-wave-silk-crimson",
};

function swayStyle(spec: { duration: number; delay: number }): CSSProperties {
  return {
    animationDuration: `${spec.duration}s`,
    animationDelay: `${spec.delay}s`,
  };
}

export default function PlayerWaves() {
  return (
    <>
      <svg
      aria-hidden
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full mix-blend-screen"
    >
      <defs>
        <linearGradient id="fg-wave-silk-halo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d8ff" stopOpacity="0" />
          <stop offset="0.36" stopColor="#c9d8ff" stopOpacity="0.34" />
          <stop offset="0.52" stopColor="#eef3ff" stopOpacity="0.8" />
          <stop offset="0.7" stopColor="#c9d8ff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#c9d8ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fg-wave-silk-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.44" stopColor="#ffffff" stopOpacity="0.36" />
          <stop offset="0.56" stopColor="#ffffff" stopOpacity="0.78" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fg-wave-silk-crimson" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e11d48" stopOpacity="0" />
          <stop offset="0.44" stopColor="#e11d48" stopOpacity="0.6" />
          <stop offset="0.56" stopColor="#fb7185" stopOpacity="0.92" />
          <stop offset="1" stopColor="#e11d48" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fg-wave-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9d8ff" stopOpacity="0" />
          <stop offset="0.14" stopColor="#c9d8ff" stopOpacity="0.3" />
          <stop offset="0.42" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="0.62" stopColor="#c9d8ff" stopOpacity="0.72" />
          <stop offset="0.86" stopColor="#c9d8ff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#c9d8ff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Шёлковые ленты */}
      {RIBBON_PATHS.map(({ spec, body, edge }, index) => (
        <g key={`ribbon-${index}`} transform={`rotate(${spec.tilt} 400 ${spec.baseY})`}>
          <g
            className={`wave-sway wave-sway-${spec.motion}`}
            style={swayStyle(spec)}
          >
            <path
              d={body}
              fill={`url(#${TONE_GRADIENT[spec.tone]})`}
              opacity={spec.opacity}
            />
            {spec.edge ? (
              <path
                d={edge}
                fill="none"
                stroke="url(#fg-wave-line)"
                strokeWidth={1.1}
                opacity={0.55}
              />
            ) : null}
          </g>
        </g>
      ))}

      {/* Светящиеся нити-жилки */}
      {FILAMENT_PATHS.map(({ spec, d }, index) => (
        <g key={`filament-${index}`} transform={`rotate(${spec.tilt} 400 ${spec.baseY})`}>
          <g
            className={`wave-sway wave-sway-${spec.motion}`}
            style={swayStyle(spec)}
          >
            <g
              className="wave-filament-glow"
              style={
                {
                  "--glow-duration": `${spec.glowDuration}s`,
                  "--glow-delay": `${spec.glowDelay}s`,
                } as CSSProperties
              }
            >
              <path
                d={d}
                fill="none"
                stroke="url(#fg-wave-line)"
                strokeWidth={spec.width * 4.5}
                strokeLinecap="round"
                opacity={0.22}
              />
              <path
                d={d}
                fill="none"
                stroke="url(#fg-wave-line)"
                strokeWidth={spec.width}
                strokeLinecap="round"
                opacity={spec.opacity}
              />
            </g>
          </g>
        </g>
      ))}
      </svg>
      {/* Тёмный «карман» поверх волн в зоне надписи: ленты уходят за него, буквы остаются чёткими. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(66%_16%_at_50%_49%,rgba(5,5,7,0.74)_0%,rgba(5,5,7,0.46)_46%,rgba(5,5,7,0.12)_72%,transparent_88%)]"
      />
    </>
  );
}
