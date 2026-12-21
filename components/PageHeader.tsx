import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site";
import ArtImage from "./ArtImage";

type PageHeaderProps = {
  /** Короткая метка раздела: «Музыка / 01». */
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  /** Ссылка или статус справа от заголовка (на широких экранах). */
  meta?: ReactNode;
};

/**
 * Шапка внутренней страницы: метка раздела, крупный заголовок, описание
 * и опциональный элемент справа. Фон — тонкие ленты света из общего визуала.
 */
export default function PageHeader({
  eyebrow,
  title,
  description,
  meta,
}: PageHeaderProps) {
  return (
    <section className="relative border-b border-white/8 py-14 sm:py-20">
      {/* Фон вынесен в отдельный слой с обрезкой, чтобы выпадающее меню
          в шапке страницы не обрезалось границей секции. */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <ArtImage
          src={siteConfig.images.ribbons}
          alt=""
          fill
          blend="screen"
          sizes="100vw"
          objectPosition="center 30%"
          className="absolute inset-0 opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bg/70 via-bg/80 to-bg" />
        <div className="pointer-events-none absolute -left-24 top-0 size-[26rem] rounded-full bg-halo/[0.06] blur-3xl" />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
            {eyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.02] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {description}
            </p>
          ) : null}
        </div>
        {meta ? <div className="shrink-0">{meta}</div> : null}
      </div>
    </section>
  );
}
