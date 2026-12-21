"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Холодное гало, следующее за курсором.
 * Полностью отключается на тач-устройствах и при отсутствии точного указателя.
 */
export default function HaloCursor() {
  const [enabled, setEnabled] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-240);
  const y = useMotionValue(-240);
  const smoothX = useSpring(x, { stiffness: 160, damping: 22, mass: 0.4 });
  const smoothY = useSpring(y, { stiffness: 160, damping: 22, mass: 0.4 });
  const reduced = useReducedMotion();

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    if (!finePointer) return;

    setEnabled(true);

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
    };

    const handleOver = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      setInteractive(
        Boolean(
          target.closest(
            "a, button, [role='button'], input, textarea, select, [data-cursor='hover']",
          ),
        ),
      );
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerover", handleOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);
    window.addEventListener("blur", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerover", handleOver);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      <motion.div
        style={{ x: reduced ? x : smoothX, y: reduced ? y : smoothY }}
        className="absolute left-0 top-0"
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          animate={{
            scale: interactive ? 1.5 : 1,
            opacity: interactive ? 0.95 : 0.65,
          }}
          transition={{ type: "spring", stiffness: 180, damping: 20 }}
          className="halo-radial size-44 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 mix-blend-screen blur-2xl sm:size-56"
        />
        <div className="absolute left-0 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-halo/90 shadow-[0_0_14px_4px_rgb(201_216_255/0.65)]" />
      </motion.div>
    </div>
  );
}
