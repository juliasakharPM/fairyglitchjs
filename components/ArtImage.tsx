"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { withBasePath } from "@/lib/site";

type ArtImageMask = "none" | "radial" | "bottom" | "both";
type ArtImageBlend = "normal" | "screen" | "lighten";
type ArtImageFit = "cover" | "contain";

export type ArtImageProps = {
  /** null/undefined сразу показывают fallback-градиент без сетевого запроса. */
  src: string | null | undefined;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  quality?: number;
  className?: string;
  imageClassName?: string;
  objectPosition?: string;
  mask?: ArtImageMask;
  blend?: ArtImageBlend;
  fit?: ArtImageFit;
  /** Подпись внутри тёмного fallback-градиента. */
  fallbackLabel?: string;
  /** Акцент fallback-градиента: холодное гало или красный. */
  fallbackAccent?: "halo" | "red";
  unoptimized?: boolean;
};

const maskClasses: Record<ArtImageMask, string> = {
  none: "",
  radial: "mask-dissolve-radial",
  bottom: "mask-dissolve-bottom",
  both: "mask-dissolve-both",
};

const blendClasses: Record<ArtImageBlend, string> = {
  normal: "",
  screen: "mix-blend-screen",
  lighten: "mix-blend-lighten",
};

const accents = {
  halo: "#C9D8FF",
  red: "#E11D48",
} as const;

function joinClasses(...values: Array<string | undefined | false>): string {
  return values.filter(Boolean).join(" ");
}

export default function ArtImage({
  src,
  alt,
  fill = false,
  width = 1200,
  height = 800,
  priority = false,
  sizes,
  quality,
  className,
  imageClassName,
  objectPosition = "center",
  mask = "none",
  blend = "normal",
  fit = "cover",
  fallbackLabel,
  fallbackAccent = "halo",
  unoptimized = false,
}: ArtImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  // У next/image в статическом экспорте (unoptimized) нет автоподстановки
  // basePath, поэтому путь вида «/images/...» префиксуем вручную.
  const imageSrc =
    src && failedSrc !== src ? withBasePath(src) : null;
  const failed = imageSrc === null;
  const accent = accents[fallbackAccent];
  const isDecorative = alt.trim().length === 0;
  // Позволяем вызывающему коду задать absolute/fixed-позиционирование обёртки,
  // не конфликтуя с базовым relative (иначе fill-изображение получает нулевую высоту).
  const hasOwnPosition = /(?:^|\s)(?:absolute|fixed|sticky)(?:\s|$)/.test(
    className ?? "",
  );

  const imageStyle: CSSProperties = { objectPosition };
  const fallbackStyle: CSSProperties = {
    backgroundImage: `
      radial-gradient(120% 90% at 50% 8%, ${accent}26 0%, transparent 58%),
      radial-gradient(80% 60% at 20% 100%, rgba(225, 29, 72, 0.10) 0%, transparent 60%),
      linear-gradient(155deg, #12141a 0%, #0b0c10 46%, #050507 100%)
    `,
  };

  return (
    <div
      className={joinClasses(
        !hasOwnPosition && "relative",
        "overflow-hidden",
        !blendClasses[blend] && "bg-surface",
        maskClasses[mask],
        blendClasses[blend],
        className,
      )}
      role={failed && !isDecorative ? "img" : undefined}
      aria-label={failed && !isDecorative ? alt : undefined}
      aria-hidden={failed && isDecorative ? true : undefined}
    >
      {failed ? (
        <div
          aria-hidden
          className="flex size-full flex-col items-center justify-center gap-3 p-5 text-center"
          style={fallbackStyle}
        >
          <span
            aria-hidden
            className="h-12 w-12 rounded-full border"
            style={{
              borderColor: `${accent}66`,
              boxShadow: `0 0 36px -8px ${accent}80, inset 0 0 18px -6px ${accent}55`,
            }}
          />
          <span className="font-mono text-[9px] uppercase tracking-[0.32em] text-muted/80">
            fairyglitch.js
          </span>
          <span className="max-w-[16ch] font-display text-[11px] font-semibold uppercase leading-relaxed tracking-[0.18em] text-text/85">
            {fallbackLabel ?? "Визуал"}
          </span>
          <span
            aria-hidden
            className="mt-1 h-px w-12"
            style={{ backgroundColor: accent }}
          />
        </div>
      ) : fill ? (
        <Image
          src={imageSrc}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes ?? "100vw"}
          quality={quality}
          unoptimized={unoptimized}
          onError={() => setFailedSrc(src ?? null)}
          className={joinClasses(
            fit === "cover" ? "object-cover" : "object-contain",
            imageClassName,
          )}
          style={imageStyle}
        />
      ) : (
        <Image
          src={imageSrc}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          sizes={sizes}
          quality={quality}
          unoptimized={unoptimized}
          onError={() => setFailedSrc(src ?? null)}
          className={joinClasses("h-auto w-full", imageClassName)}
          style={imageStyle}
        />
      )}
    </div>
  );
}
