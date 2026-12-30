"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  mulberry32,
  hashString,
  simulatedTempo,
} from "@/lib/reality";

type GenerativeBackgroundProps = {
  /** Строковый seed: от него детерминированно строятся все формы. */
  seed: string;
  palette?: string[];
  /** Настроение трека (если появится). Пока влияет только на характер движения. */
  mood?: string | null;
  /** Реальный BPM или null — тогда темп симуляции органический от seed. */
  bpm?: number | null;
  /** Идёт ли воспроизведение: включает мягкую симуляцию пульса. */
  active?: boolean;
  /** compact — для карточек/модалок: меньше частиц и DPR. */
  density?: "full" | "compact";
  className?: string;
};

type Particle = {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  drift: number;
  color: number;
  alpha: number;
};

type Ribbon = {
  baseY: number;
  amplitude: number;
  wavelength: number;
  phase: number;
  speed: number;
  width: number;
  color: number;
  alpha: number;
};

type Node = {
  x: number;
  y: number;
  radius: number;
  color: number;
};

const DEFAULT_PALETTE = ["#C9D8FF", "#8EA2D9", "#E11D48", "#F4F6FA"];

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const normalized =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  const num = Number.parseInt(normalized, 16);
  if (!Number.isFinite(num)) return [201, 216, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

/** Детерминированная сцена: одинаковая для одного seed на сервере и клиенте. */
function buildScene(seed: string, density: "full" | "compact") {
  const rng = mulberry32(hashString(`scene:${seed}`));
  const compact = density === "compact";
  const particleCount = compact ? 26 : 72;
  const ribbonCount = compact ? 3 : 5;
  const nodeCount = compact ? 7 : 12;

  const particles: Particle[] = Array.from({ length: particleCount }, () => ({
    x: rng(),
    y: rng(),
    radius: 0.6 + rng() * (compact ? 1.4 : 2.1),
    phase: rng() * Math.PI * 2,
    speed: 0.15 + rng() * 0.45,
    drift: (rng() - 0.5) * 0.035,
    color: Math.floor(rng() * 4),
    alpha: 0.25 + rng() * 0.55,
  }));

  const ribbons: Ribbon[] = Array.from({ length: ribbonCount }, (_, index) => ({
    baseY: 0.28 + (index / Math.max(1, ribbonCount - 1)) * 0.46 + (rng() - 0.5) * 0.08,
    amplitude: 0.05 + rng() * 0.12,
    wavelength: 0.8 + rng() * 1.8,
    phase: rng() * Math.PI * 2,
    speed: 0.18 + rng() * 0.35,
    width: 1 + rng() * 2.4,
    color: index % 4,
    alpha: 0.22 + rng() * 0.34,
  }));

  const nodes: Node[] = Array.from({ length: nodeCount }, () => ({
    x: 0.08 + rng() * 0.84,
    y: 0.12 + rng() * 0.76,
    radius: 1.2 + rng() * 2.4,
    color: Math.floor(rng() * 4),
  }));

  return { particles, ribbons, nodes };
}

export default function GenerativeBackground({
  seed,
  palette,
  mood,
  bpm,
  active = false,
  density = "full",
  className,
}: GenerativeBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scene = useMemo(() => buildScene(seed, density), [seed, density]);
  const colors = useMemo(() => {
    const source = palette && palette.length >= 3 ? palette : DEFAULT_PALETTE;
    return [0, 1, 2, 3].map((index) => source[index % source.length]);
  }, [palette]);

  const tempo = useMemo(() => simulatedTempo(seed, bpm), [seed, bpm]);
  const moodFactor = useMemo(
    () => (mood ? 1 + (hashString(`mood:${mood}`) % 30) / 100 : 1),
    [mood],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches;
    let frame = 0;
    let inView = true;
    let docVisible = !document.hidden;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let start = performance.now();
    let elapsed = 0;
    let last = performance.now();
    const pointer = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45, strength: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const maxDpr = density === "compact" ? 1.25 : width < 640 ? 1.5 : 2;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      const t = time / 1000;
      const pulse =
        active && !reduced
          ? 0.5 + 0.5 * Math.sin((t * tempo * Math.PI * 2) / 60)
          : 0;
      const energy = active ? 0.55 + pulse * 0.45 : 0.35;

      // База: глубокий тёмный градиент
      const base = context.createLinearGradient(0, 0, width, height);
      base.addColorStop(0, "#050507");
      base.addColorStop(0.55, "#080910");
      base.addColorStop(1, "#050507");
      context.fillStyle = base;
      context.fillRect(0, 0, width, height);

      // Крупное гало, смещённое по seed и реагирующее на курсор
      const glowX = (0.35 + ((hashString(seed) % 40) / 100) + (pointer.x - 0.5) * 0.08) * width;
      const glowY = (0.35 + (((hashString(`${seed}:y`) % 30) / 100) + (pointer.y - 0.5) * 0.08)) * height;
      const glowRadius = Math.max(width, height) * (0.55 + pulse * 0.08);
      const glow = context.createRadialGradient(
        glowX,
        glowY,
        0,
        glowX,
        glowY,
        glowRadius,
      );
      glow.addColorStop(0, rgba(colors[0], (0.18 + energy * 0.12) * (0.8 + pulse * 0.3)));
      glow.addColorStop(0.45, rgba(colors[1], 0.07 + energy * 0.04));
      glow.addColorStop(1, rgba(colors[0], 0));
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      // Второе гало акцентного цвета
      const accentX = (0.72 - ((hashString(`${seed}:ax`) % 30) / 100)) * width;
      const accentY = (0.6 + ((hashString(`${seed}:ay`) % 25) / 100)) * height;
      const accent = context.createRadialGradient(
        accentX,
        accentY,
        0,
        accentX,
        accentY,
        Math.max(width, height) * 0.5,
      );
      accent.addColorStop(0, rgba(colors[2], 0.1 + energy * 0.08));
      accent.addColorStop(1, rgba(colors[2], 0));
      context.fillStyle = accent;
      context.fillRect(0, 0, width, height);

      // Созвездие: узлы и связи
      context.lineWidth = 1;
      for (let i = 0; i < scene.nodes.length; i++) {
        const a = scene.nodes[i];
        for (let j = i + 1; j < scene.nodes.length; j++) {
          const b = scene.nodes[j];
          const dx = (a.x - b.x) * width;
          const dy = (a.y - b.y) * height;
          const distance = Math.hypot(dx, dy);
          const limit = Math.min(width, height) * 0.34;
          if (distance > limit) continue;
          const alpha = (1 - distance / limit) * (0.16 + energy * 0.14);
          context.strokeStyle = rgba(colors[0], alpha);
          context.beginPath();
          context.moveTo(a.x * width, a.y * height);
          context.lineTo(b.x * width, b.y * height);
          context.stroke();
        }
      }

      for (const node of scene.nodes) {
        const twinkle = reduced
          ? 1
          : 0.7 + 0.3 * Math.sin(t * (0.6 + node.radius * 0.12) + node.x * 12);
        const x = node.x * width + (pointer.x - 0.5) * 10;
        const y = node.y * height + (pointer.y - 0.5) * 8;
        context.fillStyle = rgba(colors[node.color], (0.45 + energy * 0.35) * twinkle);
        context.beginPath();
        context.arc(x, y, node.radius * (0.85 + pulse * 0.25), 0, Math.PI * 2);
        context.fill();
      }

      // Ленты: синусоидальные линии, детерминированные seed
      for (const ribbon of scene.ribbons) {
        const shift = (pointer.x - 0.5) * 26;
        context.beginPath();
        const steps = 36;
        for (let step = 0; step <= steps; step++) {
          const progress = step / steps;
          const x = progress * width;
          const wave =
            Math.sin(
              progress * Math.PI * 2 * ribbon.wavelength +
                ribbon.phase +
                (reduced ? 0 : t * ribbon.speed * moodFactor),
            ) *
            ribbon.amplitude *
            height;
          const y = ribbon.baseY * height + wave + shift * (ribbon.baseY - 0.5);
          if (step === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = rgba(
          colors[ribbon.color],
          ribbon.alpha * (0.75 + energy * 0.45),
        );
        context.lineWidth = ribbon.width * (active ? 1 + pulse * 0.2 : 1);
        context.stroke();
      }

      // Частицы: медленный дрейф вверх
      for (const particle of scene.particles) {
        const driftY = reduced ? 0 : (t * particle.speed * 0.02 + particle.phase) % 1;
        const y = ((particle.y - driftY + 1) % 1) * height;
        const x =
          ((particle.x + (reduced ? 0 : t * particle.drift) + 1) % 1) * width +
          (pointer.x - 0.5) * 14 * (0.4 + particle.radius);
        const flicker = reduced
          ? 1
          : 0.65 + 0.35 * Math.sin(t * particle.speed * 2 + particle.phase);
        context.fillStyle = rgba(
          colors[particle.color],
          particle.alpha * flicker * (0.75 + energy * 0.3),
        );
        context.beginPath();
        context.arc(
          x,
          y + (pointer.y - 0.5) * 8,
          particle.radius * (0.9 + pulse * 0.25),
          0,
          Math.PI * 2,
        );
        context.fill();
      }

      // Мягкое свечение вокруг курсора
      if (pointer.strength > 0.01 && !reduced) {
        const cursorGlow = context.createRadialGradient(
          pointer.x * width,
          pointer.y * height,
          0,
          pointer.x * width,
          pointer.y * height,
          Math.max(width, height) * 0.18,
        );
        cursorGlow.addColorStop(0, rgba(colors[3], 0.12 * pointer.strength));
        cursorGlow.addColorStop(1, rgba(colors[3], 0));
        context.fillStyle = cursorGlow;
        context.fillRect(0, 0, width, height);
      }

      // Лёгкая виньетка
      const vignette = context.createLinearGradient(0, 0, 0, height);
      vignette.addColorStop(0, "rgba(5, 5, 7, 0.25)");
      vignette.addColorStop(0.5, "rgba(5, 5, 7, 0)");
      vignette.addColorStop(1, "rgba(5, 5, 7, 0.55)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);
    };

    const renderStatic = () => {
      resize();
      draw(0);
    };

    const tick = (now: number) => {
      frame = 0;
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed = now - start;

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 3.5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 3.5);
      pointer.strength += (1 - pointer.strength) * Math.min(1, delta * 2);

      draw(elapsed);

      if (inView && docVisible && !reduced) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (frame || reduced || !inView || !docVisible) return;
      if (elapsed === 0) start = performance.now();
      last = performance.now();
      frame = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reduced) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (x < -0.2 || x > 1.2 || y < -0.2 || y > 1.2) return;
      pointer.tx = Math.max(0, Math.min(1, x));
      pointer.ty = Math.max(0, Math.min(1, y));
    };

    const handlePointerLeave = () => {
      pointer.tx = 0.5;
      pointer.ty = 0.45;
      pointer.strength = 0;
    };

    resize();
    draw(0);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      },
      { rootMargin: "120px" },
    );
    intersectionObserver.observe(canvas);

    const handleVisibility = () => {
      docVisible = !document.hidden;
      if (docVisible) startLoop();
      else stopLoop();
    };

    const handleReducedChange = () => {
      reduced = reducedQuery.matches;
      stopLoop();
      if (reduced) {
        elapsed = 0;
        draw(0);
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    reducedQuery.addEventListener("change", handleReducedChange);

    if (reduced) draw(0);
    else startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      reducedQuery.removeEventListener("change", handleReducedChange);
    };
  }, [scene, colors, seed, density, active, tempo, moodFactor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block size-full ${className ?? ""}`}
      style={{
        backgroundColor: "#050507",
        backgroundImage: `radial-gradient(60% 60% at 40% 35%, ${rgba(colors[0], 0.16)}, transparent 70%)`,
      }}
    />
  );
}
