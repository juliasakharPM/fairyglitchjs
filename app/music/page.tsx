import type { Metadata } from "next";
import { Send } from "lucide-react";
import ArtImage from "@/components/ArtImage";
import MusicSection from "@/components/MusicSection";
import PageHeader from "@/components/PageHeader";
import PlatformsMenu from "@/components/PlatformsMenu";
import Reveal from "@/components/Reveal";
import {
  pageMetadata,
  publicFileExists,
  resolveOgImage,
} from "@/lib/seo";
import {
  buildUtmLink,
  siteConfig,
  socials,
  upcomingRelease,
} from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Музыка",
  description:
    "Релизы и плейлист FAIRYGLITCH.JS: «Красный капюшон», предстоящий релиз «Алхимия души» и плеер прямо на странице.",
  path: "/music",
});

export default function MusicPage() {
  const releaseCoverSrc = publicFileExists(siteConfig.images.release)
    ? siteConfig.images.release
    : null;
  const upcomingCoverSrc = publicFileExists(upcomingRelease.cover)
    ? upcomingRelease.cover
    : null;
  const playerArtSrc = resolveOgImage();
  const telegramUrl = buildUtmLink(socials.telegram.href, "alchemy", "telegram");

  return (
    <main id="main" className="relative overflow-x-clip">
      <PageHeader
        eyebrow="Музыка / 01"
        title="Музыка"
        description="Все треки FAIRYGLITCH.JS в одном плейлисте — от «Красного капюшона» до новых историй. Тёмный эфир, красный акцент и голос из фрагментов. Слушайте прямо на странице, а на других площадках — в меню «Где слушать»."
        meta={
          <div className="self-start">
            <PlatformsMenu />
          </div>
        }
      />

      {/* РЕЛИЗ + ПЛЕЕР */}
      <section className="relative py-10 sm:py-14">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/3 -z-10 size-[34rem] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <MusicSection coverSrc={releaseCoverSrc} artSrc={playerArtSrc} />
        </div>
      </section>

      {/* ПРЕДСТОЯЩИЙ РЕЛИЗ */}
      <section
        id="alchemy"
        className="relative isolate overflow-hidden pb-24 pt-8 sm:pb-32 sm:pt-12"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-1/4 -z-10 size-[30rem] rounded-full bg-halo/[0.05] blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="glass-card relative overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:p-10">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                <div className="min-w-0 lg:col-span-5">
                  <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-[1.6rem] border border-white/10 lg:max-w-none">
                    <ArtImage
                      src={upcomingCoverSrc}
                      alt="Обложка предстоящего релиза «Алхимия души»"
                      fill
                      sizes="(max-width: 1023px) 88vw, 36vw"
                      className="absolute inset-0"
                      fallbackLabel="Алхимия души"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,7,0.05)_0%,rgba(5,5,7,0.12)_55%,rgba(5,5,7,0.8)_100%)]"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-halo/35 bg-bg/55 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-halo backdrop-blur">
                      Скоро
                    </span>
                    <span className="absolute inset-x-4 bottom-4 font-mono text-[9px] uppercase tracking-[0.22em] text-text/70">
                      FAIRYGLITCH.JS · upcoming
                    </span>
                  </div>
                </div>

                <div className="min-w-0 lg:col-span-7">
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                    Предстоящий релиз
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.05] sm:text-4xl lg:text-5xl">
                    {upcomingRelease.title}
                  </h2>
                  <p className="mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_2px_rgb(225_29_72/0.55)]"
                    />
                    {upcomingRelease.status}
                  </p>
                  <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                    {upcomingRelease.description}
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-accent/90"
                    >
                      <Send className="size-3.5" aria-hidden />
                      Следить за анонсом
                    </a>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted/70">
                      Дата и треклист появятся позже
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
