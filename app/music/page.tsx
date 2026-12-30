import type { Metadata } from "next";
import MusicSection from "@/components/MusicSection";
import PageHeader from "@/components/PageHeader";
import PlatformLinks from "@/components/PlatformLinks";
import ReleaseHistory from "@/components/ReleaseHistory";
import Reveal from "@/components/Reveal";
import TrackList from "@/components/TrackList";
import WaterBackdrop from "@/components/WaterBackdrop";
import { pageMetadata, resolveOgImage } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Музыка",
  description:
    "Плеер FAIRYGLITCH.JS прямо на странице: «Красный капюшон», все треки плейлиста, история выпусков и площадки, где слушать музыку.",
  path: "/music",
});

export default function MusicPage() {
  const playerArtSrc = resolveOgImage();

  return (
    <main id="main" className="relative overflow-x-clip">
      <PageHeader
        eyebrow="Музыка / 01"
        title="Музыка"
        description="Плеер прямо на странице: запускайте плейлист, переключайте треки и открывайте список композиций. А чтобы слушать на привычной площадке — выбирайте сервис в блоке «Где слушать» ниже."
      />

      {/* ПЛЕЕР — самостоятельный полноширинный блок */}
      <section id="player" className="relative py-10 sm:py-14">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/3 -z-10 size-[34rem] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <MusicSection artSrc={playerArtSrc} />
        </div>
      </section>

      {/* ГДЕ СЛУШАТЬ — кнопки площадок с логотипами */}
      <PlatformLinks />

      {/* ИСТОРИЯ ВЫПУСКОВ + ТРЕК-ЛИСТ на фоне живой воды (bg-eclipse-water) */}
      <section
        id="history"
        aria-labelledby="history-title"
        className="relative isolate overflow-hidden py-20 sm:py-28"
      >
        <WaterBackdrop className="-z-10" />

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
              Дискография / 02
            </p>
            <h2
              id="history-title"
              className="mt-4 font-display text-3xl font-semibold sm:text-4xl lg:text-5xl"
            >
              История <span className="text-muted">выпусков</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              От вышедшего EP «Красный капюшон» до будущей «Алхимии души»: что
              уже можно слушать и что готовится.
            </p>
          </Reveal>

          <div className="mt-10 grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-7">
              <ReleaseHistory />
            </div>
            <Reveal
              delay={0.08}
              className="min-w-0 lg:sticky lg:top-24 lg:col-span-5"
            >
              <TrackList />
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
