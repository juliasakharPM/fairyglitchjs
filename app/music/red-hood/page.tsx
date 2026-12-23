import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Disc3, ListMusic, Play } from "lucide-react";
import ArtImage from "@/components/ArtImage";
import Reveal from "@/components/Reveal";
import WaterBackdrop from "@/components/WaterBackdrop";
import { absoluteUrl, pageMetadata, publicFileExists } from "@/lib/seo";
import {
  release,
  releaseStory,
  siteConfig,
  siteUrl,
  type ReleaseTrack,
} from "@/lib/site";

const releaseCoverSrc = publicFileExists(release.cover)
  ? release.cover
  : null;

const pageTitle = `${release.title}: ${releaseStory.subtitle}`;

export const metadata: Metadata = pageMetadata({
  title: pageTitle,
  description:
    "История создания EP «Красный капюшон»: фольклор, братья Гримм, Перро, сериалы и психология сказок — и пять треков с описанием каждого.",
  path: "/music/red-hood",
});

function toIsoDuration(duration: string): string {
  const [minutes, seconds] = duration.split(":").map(Number);
  return `PT${minutes}M${seconds}S`;
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MusicAlbum",
  "@id": `${siteUrl}/music/red-hood/#album`,
  name: release.title,
  alternateName: pageTitle,
  albumReleaseType: "https://schema.org/EPRelease",
  datePublished: release.year,
  numTracks: release.tracks.length,
  description: releaseStory.paragraphs[0],
  url: absoluteUrl("/music/red-hood/"),
  image: absoluteUrl(release.cover),
  byArtist: {
    "@type": "MusicGroup",
    "@id": `${siteUrl}/#artist`,
    name: siteConfig.artistName,
    url: siteUrl,
  },
  track: release.tracks.map((track) => ({
    "@type": "MusicRecording",
    name: track.title,
    position: track.number,
    duration: toIsoDuration(track.duration),
  })),
};

export default function RedHoodReleasePage() {
  return (
    <>
      <main id="main" className="relative overflow-x-clip">
        {/* HERO РЕЛИЗА: обложка, название, подзаголовок и кнопки */}
        <section
          id="release-top"
          className="relative isolate overflow-hidden border-b border-white/8 py-12 sm:py-16 lg:py-20"
        >
          <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
            <ArtImage
              src={siteConfig.images.ribbons}
              alt=""
              fill
              blend="screen"
              sizes="100vw"
              objectPosition="center 30%"
              className="absolute inset-0 opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-bg/70 via-bg/85 to-bg" />
            <div className="pointer-events-none absolute -right-24 top-0 size-[30rem] rounded-full bg-accent/[0.10] blur-3xl" />
            <div className="pointer-events-none absolute -left-24 bottom-0 size-[26rem] rounded-full bg-halo/[0.06] blur-3xl" />
          </div>

          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <nav
              aria-label="Хлебные крошки"
              className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted"
            >
              <Link
                href="/music"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-halo"
              >
                <ArrowLeft className="size-3.5" aria-hidden />
                Музыка
              </Link>
              <span aria-hidden className="text-white/20">
                /
              </span>
              <span className="text-halo">Релиз</span>
            </nav>

            <div className="mt-8 grid items-center gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-14">
              <Reveal className="min-w-0 lg:col-span-7">
                <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-accent shadow-[0_0_12px_2px_rgb(225_29_72/0.55)]"
                  />
                  {release.type} · {release.year}
                </p>

                <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.02] sm:text-5xl lg:text-[3.6rem]">
                  {release.title}
                </h1>
                <p className="mt-4 font-display text-lg font-medium leading-snug text-halo sm:text-2xl">
                  {releaseStory.subtitle}
                </p>
                <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                  {release.description}
                </p>

                <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/8 pt-5">
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
                      Формат
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold">
                      {release.type}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
                      Треков
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold">
                      {release.tracks.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
                      Длительность
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold tabular-nums">
                      {release.totalDuration}
                    </dd>
                  </div>
                </dl>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href="/music#player"
                    className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-accent px-7 py-4 text-sm font-semibold text-white shadow-[0_14px_48px_-14px_rgb(225_29_72/0.9)] transition-all hover:bg-accent/90 hover:shadow-[0_18px_58px_-12px_rgb(225_29_72/1)] sm:w-auto sm:text-base"
                  >
                    <span
                      aria-hidden
                      className="grid size-7 shrink-0 place-items-center rounded-full bg-white/15 transition-transform duration-300 group-hover:scale-110"
                    >
                      <Play className="ml-0.5 size-3.5 fill-current" />
                    </span>
                    Слушать в плеере
                  </Link>
                  <Link
                    href="/music#platforms"
                    className="glass-card inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm font-medium text-text transition-colors hover:border-halo/30 hover:text-halo sm:w-auto"
                  >
                    Где слушать
                    <ArrowUpRight className="size-4 text-halo" aria-hidden />
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.1} className="min-w-0 lg:col-span-5">
                <div className="relative mx-auto w-full max-w-md">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] bg-[radial-gradient(60%_60%_at_50%_40%,rgb(225_29_72/0.28),transparent_70%)] blur-2xl"
                  />
                  <div className="glass-card halo-glow relative aspect-square overflow-hidden rounded-[2rem] border-white/10 p-2.5">
                    <div className="relative size-full overflow-hidden rounded-[1.5rem]">
                      <ArtImage
                        src={releaseCoverSrc}
                        alt="Обложка релиза «Красный капюшон»: фигура в красном капюшоне на чёрном фоне"
                        fill
                        priority
                        sizes="(max-width: 1023px) 90vw, 420px"
                        className="absolute inset-0"
                        fallbackLabel={release.title}
                        fallbackAccent="red"
                      />
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-transparent"
                      />
                      <span className="absolute bottom-4 left-4 rounded-full border border-accent/40 bg-bg/60 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-accent backdrop-blur">
                        {release.type} · {release.year}
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ИСТОРИЯ РЕЛИЗА */}
        <section
          id="story"
          aria-labelledby="story-title"
          className="relative py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
              <Reveal className="min-w-0 lg:col-span-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                  История / 01
                </p>
                <h2
                  id="story-title"
                  className="mt-4 font-display text-3xl font-semibold leading-[1.05] sm:text-4xl lg:text-[2.75rem]"
                >
                  Как рождался
                  <br />
                  <span className="text-accent">«Красный капюшон»</span>
                </h2>
                <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
                  От народных версий сказки и братьев Гримм до сериалов и
                  психологии — путь, который превратился в пять треков.
                </p>
                <div className="mt-6 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-muted/80">
                  <Disc3 className="size-3.5 text-accent" aria-hidden />
                  {release.type} · {release.year} · {release.tracks.length} треков
                </div>
              </Reveal>

              <div className="min-w-0 lg:col-span-7 lg:col-start-6">
                <Reveal>
                  <p className="border-l-2 border-accent/70 pl-5 font-display text-base leading-relaxed text-text/95 sm:text-xl sm:leading-relaxed">
                    {releaseStory.paragraphs[0]}
                  </p>
                </Reveal>

                <Reveal delay={0.06}>
                  <div className="mt-7 space-y-5 text-base leading-relaxed text-muted sm:text-[17px] sm:leading-[1.8]">
                    {releaseStory.paragraphs.slice(1).map((paragraph) => (
                      <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                    ))}
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ТРЕК-ЛИСТ: пять треков с описаниями */}
        <section
          id="tracklist"
          aria-labelledby="release-tracklist-title"
          className="relative isolate overflow-hidden py-20 sm:py-28"
        >
          <WaterBackdrop className="-z-10" />

          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                Трек-лист / 02
              </p>
              <h2
                id="release-tracklist-title"
                className="mt-4 font-display text-3xl font-semibold sm:text-4xl lg:text-5xl"
              >
                Пять <span className="text-muted">треков</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                Каждый трек — свой голос из одной сказки: от Волка до девочки,
                которая сама выбирает, кем быть.
              </p>
            </Reveal>

            <ol className="mt-10 grid gap-4">
              {release.tracks.map((track: ReleaseTrack, index: number) => {
                const note = releaseStory.trackNotes[track.number];
                return (
                  <li key={track.number}>
                    <Reveal delay={index * 0.05}>
                      <article className="glass-card group grid gap-4 rounded-[1.75rem] p-5 transition-colors hover:border-accent/35 sm:grid-cols-[auto_1fr_auto] sm:items-start sm:gap-6 sm:p-6">
                        <span
                          aria-hidden
                          className="font-display text-2xl font-semibold leading-none tabular-nums text-accent/80 transition-colors group-hover:text-accent sm:w-12 sm:pt-0.5 sm:text-3xl"
                        >
                          {String(track.number).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-semibold leading-tight sm:text-2xl">
                            «{track.title}»
                          </h3>
                          {note ? (
                            <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-muted sm:text-[15px]">
                              {note}
                            </p>
                          ) : null}
                        </div>

                        <span className="justify-self-start rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] tabular-nums tracking-[0.14em] text-muted sm:justify-self-end">
                          {track.duration}
                        </span>
                      </article>
                    </Reveal>
                  </li>
                );
              })}
            </ol>

            <Reveal>
              <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-muted sm:text-[13px]">
                  <ListMusic
                    className="mt-0.5 size-3.5 shrink-0 text-halo"
                    aria-hidden
                  />
                  Все пять треков уже есть в плеере и в общем плейлисте
                  FAIRYGLITCH.JS.
                </p>
                <Link
                  href="/music#player"
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-halo transition-colors hover:text-text"
                >
                  Открыть плеер
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ПОСЛЕСЛОВИЕ: о чём альбом + подпись */}
        <section
          id="afterword"
          aria-labelledby="afterword-title"
          className="relative pb-20 pt-4 sm:pb-28 sm:pt-6"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="glass-card halo-glow relative isolate overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:p-14">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-24 -top-24 -z-10 size-[28rem] rounded-full bg-accent/[0.14] blur-3xl"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute -bottom-24 -left-24 -z-10 size-[24rem] rounded-full bg-halo/[0.08] blur-3xl"
                />

                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                  Послесловие / 03
                </p>
                <h2
                  id="afterword-title"
                  className="mt-4 font-display text-2xl font-semibold leading-snug sm:text-3xl lg:text-[2.5rem] lg:leading-[1.15]"
                >
                  {releaseStory.afterword}
                </h2>

                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="font-display text-lg font-medium leading-relaxed text-text sm:text-2xl sm:leading-relaxed">
                    {releaseStory.signature.map((line, index) => (
                      <span
                        key={line}
                        className={
                          index === 0
                            ? "block font-mono text-[11px] font-normal uppercase tracking-[0.28em] text-accent sm:text-xs"
                            : "block"
                        }
                      >
                        {line}
                      </span>
                    ))}
                  </p>
                </div>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href="/music#player"
                    className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-accent px-7 py-4 text-sm font-semibold text-white shadow-[0_14px_48px_-14px_rgb(225_29_72/0.9)] transition-all hover:bg-accent/90 sm:w-auto sm:text-base"
                  >
                    <span
                      aria-hidden
                      className="grid size-7 shrink-0 place-items-center rounded-full bg-white/15 transition-transform duration-300 group-hover:scale-110"
                    >
                      <Play className="ml-0.5 size-3.5 fill-current" />
                    </span>
                    Слушать в плеере
                  </Link>
                  <Link
                    href="/music"
                    className="glass-card inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm font-medium text-text transition-colors hover:border-halo/30 hover:text-halo sm:w-auto"
                  >
                    <ArrowLeft className="size-4 text-halo" aria-hidden />
                    К странице музыки
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
