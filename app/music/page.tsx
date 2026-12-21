import type { Metadata } from "next";
import MusicSection from "@/components/MusicSection";
import PageHeader from "@/components/PageHeader";
import PlatformLinks from "@/components/PlatformLinks";
import { pageMetadata, resolveOgImage } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Музыка",
  description:
    "Плеер FAIRYGLITCH.JS прямо на странице: «Красный капюшон», все треки плейлиста и площадки, где слушать музыку.",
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
      <section className="relative py-10 sm:py-14">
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
    </main>
  );
}
