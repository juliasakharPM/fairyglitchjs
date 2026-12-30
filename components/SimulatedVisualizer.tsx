"use client";

import { useEffect, useMemo, useRef } from "react";
import { hashString, mulberry32, simulatedTempo } from "@/lib/reality";

type SimulatedVisualizerProps = {
  seed: string;
  bpm?: number | null;
  palette?: string[];
  playing: boolean;
  className?: string;
};

const DEFAULT_PALETTE = ["#C9D8FF", "#8EA2D9", "#E11D48", "#F4F6FA"];

/**
 * ЧЕСТНАЯ СИМУЛЯЦИЯ визуального отклика.
 *
 * Аудиопоток встроенного iframe Яндекс.Музыки недоступен странице (и это
 * не обходится), поэтому столбики не являются анализом звука: они пульсируют
 * по seed, симулированному темпу и факту воспроизведения. При
 * prefers-reduced-motion рисуется статичный кадр.
 */
export default function SimulatedVisualizer({
  seed,
  bpm,
  palette,
  playing,
  className,
}: SimulatedVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colors = useMemo(() => {
    const source = palette && palette.length >= 3 ? palette : DEFAULT_PALETTE;
    return [0, 1, 2, 3].map((index) => source[index % source.length]);
  }, [palette]);
  const tempo = useMemo(() => simulatedTempo(seed, bpm), [seed, bpm]);
  const barSeeds = useMemo(() => {
    const rng = mulberry32(hashString(`bars:${seed}`));
    return Array.from({ length: 24 }, () => ({
      base: 0.18 + rng() * 0.48,
      swing: 0.12 + rng() * 0.32,
      phase: rng() * Math.PI * 2,
      color: Math.floor(rng() * 3),
    }));
  }, [seed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let inView = true;
    let dpr = 1;
    let lastDraw = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const count = barSeeds.length;
      const gap = Math.max(2, width * 0.012);
      const barWidth = Math.max(1.5, (width - gap * (count - 1)) / count);
      const beat = reduced ? 0 : (time / 1000) * (tempo / 60);

      for (let i = 0; i < count; i++) {
        const bar = barSeeds[i];
        let level = bar.base;
        if (playing && !reduced) {
          const wave =
            0.5 +
            0.5 *
              Math.sin(beat * Math.PI * 2 * 0.5 + bar.phase + i * 0.35);
          const pulse = 0.5 + 0.5 * Math.sin(beat * Math.PI * 2);
          level = Math.min(0.96, bar.base + bar.swing * wave * (0.55 + pulse * 0.45));
        } else if (!reduced) {
          level = bar.base * (0.75 + 0.1 * Math.sin(time / 1600 + bar.phase));
        }
        const barHeight = Math.max(2, level * height);
        const x = i * (barWidth + gap);
        context.fillStyle = colors[bar.color];
        context.globalAlpha = playing ? 0.9 : 0.45;
        context.beginPath();
        context.roundRect(
          x,
          height - barHeight,
          barWidth,
          barHeight,
          Math.min(barWidth / 2, 2.5),
        );
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      frame = 0;
      if (now - lastDraw > 33) {
        lastDraw = now;
        draw(now);
      }
      if (inView && !reduced) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (frame || reduced || !inView) return;
      frame = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    resize();
    draw(0);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView) start();
      else stop();
    });
    intersectionObserver.observe(canvas);

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const handleReducedChange = () => {
      reduced = reducedQuery.matches;
      stop();
      draw(performance.now());
      start();
    };
    reducedQuery.addEventListener("change", handleReducedChange);

    if (!reduced) start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedQuery.removeEventListener("change", handleReducedChange);
    };
  }, [barSeeds, colors, playing, tempo]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block size-full ${className ?? ""}`}
    />
  );
}
