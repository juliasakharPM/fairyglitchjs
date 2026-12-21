"use client";

import { useEffect, useRef } from "react";

type RibbonsCanvasProps = {
  className?: string;
  /** Количество лент: 4–10. */
  ribbons?: number;
};

type Point = { x: number; y: number };

const palette = [
  { r: 201, g: 216, b: 255 },
  { r: 155, g: 170, b: 215 },
  { r: 225, g: 29, b: 72 },
];

function rgba({ r, g, b }: { r: number; g: number; b: number }, alpha: number) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function RibbonsCanvas({
  className,
  ribbons = 7,
}: RibbonsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const covered = Math.min(Math.max(ribbons, 4), 10);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let disposed = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (reduced) draw(1800);
    };

    const draw = (time: number) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      const seconds = time * 0.00004;

      for (let i = 0; i < covered; i += 1) {
        const progress = covered <= 1 ? 0.5 : i / (covered - 1);
        const baseY = height * (0.16 + progress * 0.74);
        const amplitude = height * (0.055 + (i % 3) * 0.042);
        const frequency = 1.05 + (i % 4) * 0.34;
        const speed = 1 + (i % 3) * 0.27;
        const phase = seconds * speed + i * 1.37;
        const color = palette[i % palette.length];

        const segments = 30;
        const points: Point[] = [];

        for (let j = 0; j <= segments; j += 1) {
          const ratio = j / segments;
          const x = ratio * width;
          const y =
            baseY +
            Math.sin(ratio * Math.PI * frequency + phase) * amplitude +
            Math.sin(ratio * Math.PI * frequency * 2.1 + phase * 1.4) *
              amplitude *
              0.26 +
            Math.sin(phase * 0.7 + progress * 3.1) * height * 0.035;

          points.push({ x, y });
        }

        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        const alpha = 0.05 + (((i * 7) % 13) / 13) * 0.14;

        gradient.addColorStop(0, rgba(color, 0));
        gradient.addColorStop(0.18, rgba(color, alpha));
        gradient.addColorStop(0.5, rgba(color, alpha * 0.55));
        gradient.addColorStop(0.82, rgba(color, alpha));
        gradient.addColorStop(1, rgba(color, 0));

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 0.8 + (i % 3) * 0.6;
        ctx.shadowBlur = 16;
        ctx.shadowColor = rgba(color, 0.28);
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        for (let j = 1; j < points.length - 1; j += 1) {
          const control = points[j];
          const next = points[j + 1];
          ctx.quadraticCurveTo(
            control.x,
            control.y,
            (control.x + next.x) / 2,
            (control.y + next.y) / 2,
          );
        }

        const last = points[points.length - 1];
        ctx.quadraticCurveTo(last.x, last.y, last.x, last.y);
        ctx.stroke();

        // Второй, более широкий и слабый проход создаёт объём ленты.
        ctx.save();
        ctx.translate(0, 2.5 + (i % 2) * 2);
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 4 + (i % 3) * 2.5;
        ctx.stroke();
        ctx.restore();
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
    };

    const loop = (time: number) => {
      if (disposed) return;
      if (visible && !document.hidden) draw(time);
      frame = window.requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true;
      },
      { rootMargin: "120px" },
    );
    intersectionObserver.observe(canvas);

    resize();

    if (!reduced) frame = window.requestAnimationFrame(loop);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [ribbons]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className ?? "pointer-events-none absolute inset-0 size-full"}
    />
  );
}
