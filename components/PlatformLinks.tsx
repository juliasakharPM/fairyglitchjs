import { ArrowUpRight } from "lucide-react";
import PlatformIcon from "./PlatformIcon";
import Reveal from "./Reveal";
import { buildUtmLink, musicPlatforms } from "@/lib/site";

/**
 * Блок «Где слушать» на странице музыки: аккуратные кнопки-плитки
 * с логотипом и названием каждой площадки. Порядок — по популярности:
 * сначала Россия, затем мировые сервисы, в конце — плейлист со всеми треками.
 */
export default function PlatformLinks() {
  return (
    <section
      id="platforms"
      aria-labelledby="platforms-title"
      className="relative isolate pb-24 pt-6 sm:pb-32 sm:pt-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 -z-10 size-[26rem] rounded-full bg-halo/[0.05] blur-3xl"
      />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                Площадки
              </p>
              <h2
                id="platforms-title"
                className="mt-3 font-display text-2xl font-semibold leading-tight sm:text-3xl"
              >
                Где слушать
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Все треки FAIRYGLITCH.JS — на стриминговых площадках. Сначала
              сервисы для России, затем мировые, в конце — плейлист со всеми
              композициями.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <ul className="mt-7 grid grid-cols-1 gap-2.5 min-[430px]:grid-cols-2 sm:gap-3 lg:grid-cols-4">
            {musicPlatforms.map((platform) => (
              <li key={platform.id} className="min-w-0">
                <a
                  href={buildUtmLink(platform.href, "platforms", platform.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-card group flex h-full items-center gap-3 rounded-2xl px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-halo/30 hover:bg-white/[0.05] sm:px-4 sm:py-3.5"
                >
                  <PlatformIcon
                    id={platform.id}
                    className="size-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-text transition-colors group-hover:text-halo">
                      {platform.label}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                      {platform.kind}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-muted/60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-halo"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
