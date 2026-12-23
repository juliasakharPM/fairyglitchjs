import Link from "next/link";
import { ArrowUpRight, Check, Hourglass } from "lucide-react";
import ArtImage from "./ArtImage";
import Reveal from "./Reveal";
import { publicFileExists } from "@/lib/seo";
import {
  buildUtmLink,
  release,
  siteConfig,
  socials,
  upcomingRelease,
} from "@/lib/site";

/**
 * «История выпусков» на странице музыки: таймлайн из вышедшего EP
 * «Красный капюшон» и предстоящего релиза «Алхимия души».
 * Даты и факты берутся из lib/site.ts — ничего не выдумывается.
 * Карточка «Красного капюшона» ведёт на страницу релиза /music/red-hood.
 */
export default function ReleaseHistory() {
  const releaseCoverSrc = publicFileExists(siteConfig.images.release)
    ? siteConfig.images.release
    : null;
  const upcomingCoverSrc = publicFileExists(upcomingRelease.cover)
    ? upcomingRelease.cover
    : null;
  const telegramUrl = buildUtmLink(socials.telegram.href, "alchemy", "telegram");

  const items = [
    {
      key: "red-hood",
      status: "Вышел",
      StatusIcon: Check,
      statusClass: "border-accent/40 bg-accent/15 text-accent",
      label: `${release.type} · ${release.year}`,
      title: release.title,
      description: release.description,
      meta: `${release.tracks.length} треков · ${release.totalDuration}`,
      coverSrc: releaseCoverSrc,
      fallbackLabel: release.title,
      fallbackAccent: "red" as const,
      actionHref: "/music/red-hood",
      actionLabel: "О релизе",
      external: false,
    },
    {
      key: "alchemy",
      status: "Скоро",
      StatusIcon: Hourglass,
      statusClass: "border-halo/35 bg-halo/10 text-halo",
      label: "Предстоящий релиз",
      title: upcomingRelease.title,
      description: upcomingRelease.description,
      meta: upcomingRelease.status,
      coverSrc: upcomingCoverSrc,
      fallbackLabel: upcomingRelease.title,
      fallbackAccent: "halo" as const,
      actionHref: telegramUrl,
      actionLabel: "Следить за анонсом",
      external: true,
    },
  ];

  const cardClass =
    "glass-card group flex flex-col gap-5 rounded-[1.75rem] p-5 transition-all hover:-translate-y-0.5 hover:border-halo/30 sm:flex-row sm:items-center sm:p-6";

  return (
    <div className="relative">
      {/* Вертикальная линия таймлайна */}
      <span
        aria-hidden
        className="absolute bottom-6 left-[15px] top-6 w-px bg-gradient-to-b from-accent/60 via-halo/35 to-transparent sm:left-[19px]"
      />

      <ol className="grid gap-4 sm:gap-5">
        {items.map((item, index) => {
          const StatusIcon = item.StatusIcon;
          const card = (
            <>
              <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[1.25rem] border border-white/10 sm:w-36 lg:w-40">
                <ArtImage
                  src={item.coverSrc}
                  alt={`Обложка релиза «${item.title}»`}
                  fill
                  sizes="(max-width: 639px) 88vw, 160px"
                  className="absolute inset-0"
                  fallbackLabel={item.fallbackLabel}
                  fallbackAccent={item.fallbackAccent}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] ${item.statusClass}`}
                  >
                    {item.status}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                    {item.label}
                  </span>
                </div>

                <h3 className="mt-2.5 font-display text-xl font-semibold leading-tight transition-colors group-hover:text-halo sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted/80">
                    {item.meta}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-halo transition-colors group-hover:text-text">
                    {item.actionLabel}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
              </div>
            </>
          );

          return (
            <li key={item.key} className="relative pl-10 sm:pl-14">
              <Reveal delay={index * 0.06}>
                <span
                  aria-hidden
                  className="absolute left-0 top-5 z-10 grid size-8 place-items-center rounded-full border border-white/15 bg-bg/95 text-halo shadow-[0_0_22px_-4px_rgb(201_216_255/0.55)] sm:size-10"
                >
                  <StatusIcon className="size-4" />
                </span>

                {item.external ? (
                  <a
                    href={item.actionHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cardClass}
                  >
                    {card}
                  </a>
                ) : (
                  <Link href={item.actionHref} className={cardClass}>
                    {card}
                  </Link>
                )}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
