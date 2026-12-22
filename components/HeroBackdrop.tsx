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
 * Картинка показывается целиком (object-contain), без приближения:
 * сцена лишь слегка «дышит» по вертикали при скролле, поэтому голова
 * и кольцо никогда не обрезаются.
 */
export default function HeroBackdrop() {
  const { scrollY } = useScroll();
  const reduced = useReducedMotion();
  const y = useTransform(scrollY, [0, 520], [0, 12]);

  return (
    <motion.div
      className="absolute inset-0 -z-10"
      style={reduced ? undefined : { y }}
    >
      <ArtImage
        src="/images/hero-banner.jpg"
        alt="FAIRYGLITCH.JS на фоне холодного кольца гало"
        fill
        fit="contain"
        priority
        quality={90}
        sizes="100vw"
        objectPosition="center"
        className="absolute inset-0"
      />
    </motion.div>
  );
}
