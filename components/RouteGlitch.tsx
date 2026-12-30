"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { normalizePathname } from "@/lib/site";

const GLITCH_DURATION_MS = 420;

const SLICES = [
  { top: "8%", height: "10%", delay: "0ms", tone: "halo" },
  { top: "30%", height: "7%", delay: "35ms", tone: "accent" },
  { top: "49%", height: "12%", delay: "15ms", tone: "halo" },
  { top: "70%", height: "6%", delay: "50ms", tone: "accent" },
  { top: "84%", height: "9%", delay: "25ms", tone: "halo" },
] as const;

/**
 * Короткий глитч-переход между страницами (≈0.42 с).
 * Оверлей не перехватывает клики (pointer-events-none) и не задерживает
 * навигацию. При prefers-reduced-motion не показывается вообще.
 */
export default function RouteGlitch() {
  const pathname = usePathname();
  const normalized = normalizePathname(pathname);
  const previousRef = useRef(normalized);
  const [burst, setBurst] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (previousRef.current === normalized) return;
    previousRef.current = normalized;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    setBurst((value) => value + 1);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBurst(0);
      timerRef.current = null;
    }, GLITCH_DURATION_MS);
  }, [normalized]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!burst) return null;

  return (
    <div
      key={burst}
      aria-hidden="true"
      data-route-glitch
      className="route-glitch pointer-events-none fixed inset-0 z-[85] overflow-hidden"
    >
      {SLICES.map((slice, index) => (
        <span
          key={index}
          className={`route-glitch-slice absolute inset-x-[-10%] block ${
            slice.tone === "accent"
              ? "bg-gradient-to-r from-transparent via-accent/45 to-halo/35"
              : "bg-gradient-to-r from-halo/40 via-white/20 to-transparent"
          }`}
          style={{
            top: slice.top,
            height: slice.height,
            animationDelay: slice.delay,
            mixBlendMode: "screen",
          }}
        />
      ))}
      <span className="route-glitch-veil absolute inset-0 block bg-bg/30" />
    </div>
  );
}
