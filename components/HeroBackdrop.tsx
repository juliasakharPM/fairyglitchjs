"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import ArtImage from "./ArtImage";

/**
 * Фон hero-сцены: портрет в холодном кольце гало.
 * Сцена сверху ограничена по высоте, поэтому параллакс небольшой —
 * портрет не «уезжает» и не оголяет край, а лицо остаётся в верхней части кадра.
 */
export default function HeroBackdrop() {
  const { scrollY } = useScroll();
  const reduced = useReducedMotion();
  const y = useTransform(scrollY, [0, 520], [0, 44]);
  const scale = useTransform(scrollY, [0, 520], [1.03, 1.1]);

  return (
    <motion.div
      className="absolute -inset-y-[10%] inset-x-0 -z-10"
      style={reduced ? undefined : { y, scale }}
    >
      <ArtImage
        src="/images/hero-banner.jpg"
        alt="FAIRYGLITCH.JS на фоне холодного кольца гало"
        fill
        priority
        quality={90}
        sizes="100vw"
        objectPosition="center 28%"
        className="absolute inset-0"
      />
    </motion.div>
  );
}
