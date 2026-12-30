import type { Metadata } from "next";
import MusicExperience from "@/components/MusicExperience";
import PageHeader from "@/components/PageHeader";
import PlatformLinks from "@/components/PlatformLinks";
import ReleaseHistory from "@/components/ReleaseHistory";
import Reveal from "@/components/Reveal";
import TrackList from "@/components/TrackList";
import WaterBackdrop from "@/components/WaterBackdrop";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Музыка",
  description:
    "Плеер Яндекс.Музыки, созвездие треков FAIRYGLITCH.JS, релиз «Красный капюшон», история выпусков и площадки для прослушивания.",
  path: "/music",
});

export default function MusicPage() {
  return (
    <main id="main" className="relative overflow-x-clip">
      <PageHeader
        eyebrow="Музыка / 01"
        title="Музыка"
        description="Плеер Яндекс.Музыки, созвездие треков и генеративная сцена от seed. Выберите трек — фон и палитра изменятся вместе с ним."
      />

      {/* ПЛЕЕР + СОЗВЕЗДИЕ ТРЕКОВ (генеративная сцена и плеер-адаптер) */}
      <MusicExperience />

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
              Дискография / 03
            </p>
            <h2
              id="history-title"
              className="mt-4 font-display text-3xl font-semibold sm:text-4xl lg:text-5xl"
            >
              История <span className="text-muted">выпусков</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Вышедший EP «Красный капюшон» и предстоящий релиз «Алхимия души».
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
