import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Hourglass,
  Instagram,
  Play,
  Send,
  Users,
} from "lucide-react";
import ArtImage from "@/components/ArtImage";
import GlitchText from "@/components/GlitchText";
import HeroBackdrop from "@/components/HeroBackdrop";
import RandomReality from "@/components/RandomReality";
import Reveal from "@/components/Reveal";
import RibbonsCanvas from "@/components/RibbonsCanvas";
import {
  absoluteUrl,
  getOgImage,
  publicFileExists,
} from "@/lib/seo";
import {
  buildUtmLink,
  manifestoFacts,
  manifestoParagraphs,
  release,
  siteConfig,
  siteUrl,
  socials,
  upcomingRelease,
} from "@/lib/site";

const ogImage = getOgImage();

export const metadata: Metadata = {
  title: { absolute: siteConfig.title },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.shortDescription,
    images: [ogImage.url],
  },
};

const marqueeItems = [
  "AI-ARTIST",
  "DARK ETHEREAL",
  "GLITCH-CHIC",
  "REALITY ARCHITECT",
  "WORLD WITHOUT A NAME",
];

/** Единый ритм заголовков секций: надзаголовок, название, описание. */
const sectionPad = "relative py-24 sm:py-32";

function toIsoDuration(duration: string): string {
  const [minutes, seconds] = duration.split(":").map(Number);
  return `PT${minutes}M${seconds}S`;
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MusicGroup",
      "@id": `${siteUrl}/#artist`,
      name: siteConfig.artistName,
      alternateName: "FAIRYGLITCH",
      url: siteUrl,
      description: siteConfig.description,
      image: [
        absoluteUrl(siteConfig.images.hero),
        absoluteUrl(siteConfig.images.portrait),
      ],
      genre: ["Dark Ethereal", "Glitch-Chic", "AI Art", "Electronic"],
      sameAs: [
        socials.yandexMusic.href,
        socials.vk.href,
        socials.telegram.href,
        socials.instagram.href,
      ],
      album: {
        "@id": `${siteUrl}/#album-red-hood`,
      },
    },
    {
      "@type": "MusicAlbum",
      "@id": `${siteUrl}/#album-red-hood`,
      name: release.title,
      albumReleaseType: "https://schema.org/EPRelease",
      datePublished: release.year,
      numTracks: release.tracks.length,
      description: release.description,
      url: `${siteUrl}/music`,
      image: absoluteUrl(siteConfig.images.release),
      byArtist: {
        "@id": `${siteUrl}/#artist`,
      },
      track: release.tracks.map((track) => ({
        "@type": "MusicRecording",
        name: track.title,
        position: track.number,
        duration: toIsoDuration(track.duration),
      })),
    },
  ],
};

export default function HomePage() {
  const releaseCoverSrc = publicFileExists(siteConfig.images.release)
    ? siteConfig.images.release
    : null;
  const upcomingCoverSrc = publicFileExists(upcomingRelease.cover)
    ? upcomingRelease.cover
    : null;
  const alchemyTelegramUrl = buildUtmLink(
    socials.telegram.href,
    "alchemy",
    "telegram",
  );

  const socialCards = [
    {
      key: "vk",
      label: socials.vk.label,
      handle: socials.vk.handle,
      href: buildUtmLink(socials.vk.href, "social", "vk"),
      // TODO: content — заменить на согласованное описание (см. content/AUDIT.md).
      description: "Сообщество FAIRYGLITCH.JS во «ВКонтакте».",
      icon: Users,
      stat: {
        label: "Подписчики",
        value: siteConfig.stats.vkFollowers,
      },
    },
    {
      key: "telegram",
      label: socials.telegram.label,
      handle: socials.telegram.handle,
      href: buildUtmLink(socials.telegram.href, "social", "telegram"),
      // TODO: content
      description: "Telegram-канал FAIRYGLITCH.JS.",
      icon: Send,
      stat: null,
    },
    {
      key: "instagram",
      label: socials.instagram.label,
      handle: socials.instagram.handle,
      href: buildUtmLink(socials.instagram.href, "social", "instagram"),
      // TODO: content
      description: "Страница FAIRYGLITCH.JS в Instagram.",
      icon: Instagram,
      stat: null,
    },
  ];

  return (
    <>
      <main id="main" className="relative overflow-x-clip">
        {/* HERO */}
        <section id="top" className="relative isolate overflow-hidden">
          {/*
            Двухчастная сцена: сверху — портрет в кольце гало целиком
            (пропорции сцены совпадают с пропорциями картинки, поэтому она
            не обрезается), ниже — текстовый блок на тёмном фоне. Они не
            накладываются друг на друга: название и кнопки никогда не
            перекрывают лицо.
          */}
          <div className="relative mx-auto aspect-[1500/1120] max-h-[56svh] w-full max-w-[1500px] overflow-hidden">
            <HeroBackdrop />
            <div
              aria-hidden
              className="absolute inset-0 -z-[5] bg-[radial-gradient(70%_55%_at_50%_0%,rgb(201_216_255/0.10),transparent_65%)]"
            />
            {/* Боковые вуали: на широких экранах растворяют края портрета в фон */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 z-[1] hidden w-1/4 bg-gradient-to-r from-bg via-bg/70 to-transparent sm:block"
            />
            <div
              aria-hidden
              className="absolute inset-y-0 right-0 z-[1] hidden w-1/4 bg-gradient-to-l from-bg via-bg/70 to-transparent sm:block"
            />
            {/* Верхняя вуаль — чтобы шапка читалась поверх кольца гало */}
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 z-[1] h-20 bg-gradient-to-b from-bg/85 to-transparent sm:h-24"
            />
            {/* Нижняя вуаль — мягко растворяет сцену в фон страницы */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-bg via-bg/60 to-transparent sm:h-32"
            />
            <RibbonsCanvas className="pointer-events-none absolute inset-0 z-[2] size-full opacity-40" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-10 pt-10 sm:px-8 sm:pb-12 sm:pt-12 lg:pt-14">
            <div className="max-w-3xl">
              <p className="flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.28em] text-halo/90 sm:text-[10px]">
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-accent shadow-[0_0_12px_2px_rgb(225_29_72/0.55)]"
                />
                AI-ARTIST / WORLD WITHOUT A NAME
              </p>

              <h1 className="mt-4 font-display text-[clamp(1.15rem,5.5vw,3.7rem)] font-extrabold uppercase leading-[0.98] text-text sm:mt-5">
                <GlitchText
                  text="FAIRYGLITCH.JS"
                  className="-mr-[0.28em] tracking-[0.28em]"
                />
              </h1>

              <p className="mt-4 font-display text-[clamp(0.95rem,2vw,1.5rem)] font-medium leading-snug text-halo sm:mt-5">
                {siteConfig.tagline}
              </p>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:mt-5 sm:text-base">
                {siteConfig.intro}{" "}
                <span className="font-mono text-accent" aria-hidden>
                  &gt;&gt;&gt;
                </span>
              </p>
            </div>

            {/* Главный призыв внизу героя: переход на страницу с плеером */}
            <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/music"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-accent px-7 py-4 text-sm font-semibold text-white shadow-[0_14px_48px_-14px_rgb(225_29_72/0.9)] transition-all hover:bg-accent/90 hover:shadow-[0_18px_58px_-12px_rgb(225_29_72/1)] sm:w-auto sm:text-base"
              >
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-white/15 transition-transform duration-300 group-hover:scale-110"
                >
                  <Play className="ml-0.5 size-3.5 fill-current" />
                </span>
                Слушать музыку
              </Link>
              <Link
                href="/gallery"
                className="glass-card inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm font-medium text-text transition-colors hover:border-halo/30 hover:text-halo sm:w-auto"
              >
                Смотреть галерею
                <ArrowUpRight className="size-4 text-halo" aria-hidden />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/8 pt-4 font-mono text-[9px] uppercase tracking-[0.22em] text-muted sm:mt-11">
              <span className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-1 rounded-full bg-halo shadow-[0_0_8px_2px_rgb(201_216_255/0.5)]"
                />
                Сигнал открыт · 2026
              </span>
              <a
                href="#manifesto"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-text"
              >
                Листать вниз
                <ArrowDown className="size-3 text-halo" aria-hidden />
              </a>
              <span className="hidden sm:inline">ALT. REALITY / 01</span>
            </div>
          </div>
        </section>

        {/* СЛУЧАЙНАЯ РЕАЛЬНОСТЬ — seed + трек + фрагмент, shareable URL */}
        <RandomReality />

        {/* МАНИФЕСТ — текстовый разворот без портрета */}
        <section
          id="manifesto"
          className="relative isolate overflow-hidden py-24 sm:py-32"
        >
          <ArtImage
            src={siteConfig.images.ribbons}
            alt=""
            fill
            blend="screen"
            sizes="100vw"
            className="absolute inset-0 -z-10 opacity-40"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-b from-bg via-bg/60 to-bg"
          />

          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="min-w-0 lg:col-span-5">
                <Reveal>
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                    Манифест / 01
                  </p>
                  <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.05] sm:text-4xl lg:text-5xl">
                    Мир без названия
                    <br />
                    <span className="text-halo">уже существует</span>
                  </h2>
                </Reveal>

                <Reveal delay={0.08}>
                  <dl className="mt-8 grid max-w-xl gap-4 border-t border-white/8 pt-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {manifestoFacts.map((fact) => (
                      <div key={fact.term}>
                        <dt className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                          {fact.term}
                        </dt>
                        <dd className="mt-1.5 text-sm text-text/90">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <Link
                    href="/about"
                    className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-halo transition-colors hover:text-text"
                  >
                    Обо мне
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </Reveal>
              </div>

              <Reveal delay={0.12} className="min-w-0 lg:col-span-7">
                <div className="space-y-5 text-base leading-relaxed sm:text-lg sm:leading-relaxed">
                  <p className="text-text/90">{manifestoParagraphs[0]}</p>
                  <p className="text-muted">{manifestoParagraphs[1]}</p>
                </div>
              </Reveal>
            </div>
          </div>

          <div
            aria-hidden
            className="relative mt-16 overflow-hidden border-y border-white/8 py-4 sm:mt-20"
          >
            <div className="marquee-track flex w-max items-center">
              {[0, 1].map((group) => (
                <div
                  key={group}
                  className="flex shrink-0 items-center gap-8 pr-8 font-mono text-[10px] uppercase tracking-[0.3em] text-text/60 sm:text-[11px]"
                >
                  {marqueeItems.map((item) => (
                    <span key={`${group}-${item}`} className="flex items-center gap-8">
                      {item}
                      <span className="text-accent">✦</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* СЕЙЧАС: свежий релиз и предстоящий */}
        <section id="now" className={sectionPad}>
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                Сейчас / 02
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl lg:text-5xl">
                Новое <span className="text-muted">и скорое</span>
              </h2>
              {/* TODO: content — заменить на согласованный текст (см. content/AUDIT.md). */}
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                Релиз «Красный капюшон» и предстоящий релиз. Плеер и площадки —
                на странице музыки.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-4 lg:grid-cols-12 lg:gap-5">
              <Reveal className="min-w-0 lg:col-span-7">
                <Link
                  href="/music/red-hood"
                  className="glass-card group flex h-full flex-col gap-5 rounded-[2rem] p-5 transition-all hover:-translate-y-1 hover:border-halo/30 sm:flex-row sm:p-6"
                >
                  <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[1.4rem] border border-white/10 sm:w-[42%]">
                    <ArtImage
                      src={releaseCoverSrc}
                      alt="Обложка релиза «Красный капюшон»: фигура в красном капюшоне на чёрном фоне"
                      fill
                      sizes="(max-width: 639px) 88vw, 280px"
                      className="absolute inset-0"
                      fallbackLabel="Красный капюшон"
                      fallbackAccent="red"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-accent/40 bg-accent/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-accent backdrop-blur">
                      {release.type} · {release.year}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-halo">
                      Новый релиз
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-3xl">
                      {release.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {release.description}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      <span>{release.tracks.length} треков</span>
                      <span className="text-white/20">/</span>
                      <span>{release.totalDuration}</span>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-halo sm:mt-auto sm:pt-6">
                      История релиза и трек-лист
                      <ArrowUpRight
                        className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>

              <Reveal delay={0.08} className="min-w-0 lg:col-span-5">
                <a
                  href={alchemyTelegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-card group flex h-full flex-col overflow-hidden rounded-[2rem] transition-all hover:-translate-y-1 hover:border-halo/30"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <ArtImage
                      src={upcomingCoverSrc}
                      alt="Обложка предстоящего релиза «Алхимия души»"
                      fill
                      sizes="(max-width: 1023px) 92vw, 36vw"
                      className="absolute inset-0"
                      fallbackLabel="Алхимия души"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/12 bg-bg/55 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-halo backdrop-blur">
                      Скоро
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">
                      Предстоящий релиз
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold leading-tight text-halo">
                      {upcomingRelease.title}
                    </h3>
                    <p className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      <Hourglass className="size-3.5 text-accent" aria-hidden />
                      {upcomingRelease.status}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {upcomingRelease.description}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-halo sm:mt-auto sm:pt-5">
                      Следить за анонсом
                      <ArrowUpRight
                        className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </div>
                </a>
              </Reveal>
            </div>
          </div>
        </section>

        {/* СОЦСЕТИ */}
        <section
          id="social"
          className="relative isolate overflow-hidden py-24 sm:py-32"
        >
          <ArtImage
            src={siteConfig.images.eclipse}
            alt=""
            fill
            blend="screen"
            sizes="100vw"
            objectPosition="center 40%"
            className="absolute inset-0 -z-10 opacity-50"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-b from-bg via-bg/75 to-bg"
          />

          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                Сигналы / 03
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl lg:text-5xl">
                Найти меня
                <span className="text-muted"> можно здесь</span>
              </h2>
              {/* TODO: content */}
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                Социальные сети и площадки FAIRYGLITCH.JS.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {socialCards.map((card) => {
                const Icon = card.icon;
                return (
                  <a
                    key={card.key}
                    href={card.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card group flex min-w-0 flex-col rounded-[1.75rem] p-6 transition-all hover:-translate-y-1 hover:border-halo/30"
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-halo">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <ArrowUpRight
                        className="size-4 text-muted transition-colors group-hover:text-halo"
                        aria-hidden
                      />
                    </div>
                    <p className="mt-5 font-display text-lg font-semibold">
                      {card.label}
                    </p>
                    <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                      {card.handle}
                    </p>

                    {card.stat ? (
                      <dl className="mt-5 flex gap-8">
                        <div>
                          <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                            {card.stat.label}
                          </dt>
                          <dd className="mt-1 font-display text-xl font-semibold">
                            {card.stat.value}
                          </dd>
                        </div>
                      </dl>
                    ) : null}

                    <div className="mt-auto pt-5">
                      <p className="border-t border-white/8 pt-4 text-sm leading-relaxed text-muted">
                        {card.description}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>

            <p className="mt-5 max-w-3xl font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-muted/60">
              * Instagram принадлежит Meta, деятельность которой признана
              экстремистской и запрещена на территории РФ.
            </p>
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
