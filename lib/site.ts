import {
  playlistMeta,
  tracks as realityTracks,
} from "@/content/tracks";
import { releaseStory } from "@/content/release-story";

export { releaseStory };

const embedHeightValue = Number(
  process.env.NEXT_PUBLIC_YANDEX_MUSIC_EMBED_HEIGHT || 560,
);

/**
 * Значение из env или запасной вариант. Важно: GitHub Actions подставляет
 * незаданные Variables как пустую строку, поэтому пустое значение
 * приравниваем к «не задано» (иначе ссылки превращались бы в href="").
 */
function envValue(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

export const siteUrl = envValue(
  process.env.NEXT_PUBLIC_SITE_URL,
  "https://fairyglitch.example",
).replace(/\/+$/, "");

/**
 * Подпапка, в которой живёт сайт: например «/fairyglitchjs» для GitHub Pages.
 * Пустая строка — сайт в корне домена (локальная разработка, будущий домен).
 */
export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/\/+$/, "");

/** Добавляет basePath к публичному пути вида «/images/...». */
export function withBasePath(pathname: string): string {
  if (!basePath || !pathname.startsWith("/")) return pathname;
  return `${basePath}${pathname}`;
}

/**
 * Приводит pathname из usePathname к виду «/music»: без basePath
 * и без хвостового слэша (trailingSlash: true добавляет его в URL).
 */
export function normalizePathname(pathname: string): string {
  let value = pathname || "/";
  if (basePath && (value === basePath || value.startsWith(`${basePath}/`))) {
    value = value.slice(basePath.length) || "/";
  }
  if (value.length > 1) value = value.replace(/\/+$/, "");
  return value || "/";
}

export const siteConfig = {
  name: "FAIRYGLITCH.JS",
  artistName: "FAIRYGLITCH.JS",
  tagline: "Архитектор реальности: Мир без названия",
  title: "FAIRYGLITCH.JS — Архитектор реальности: Мир без названия",
  // TODO: content — заменить на согласованный текст артиста (см. content/AUDIT.md).
  description:
    "FAIRYGLITCH.JS: музыка, релиз «Красный капюшон», плейлист на Яндекс.Музыке, клипы и галерея.",
  // TODO: content
  shortDescription:
    "Музыка FAIRYGLITCH.JS: релиз «Красный капюшон» и плейлист.",
  // TODO: content — нейтральная заглушка вместо прежнего текста.
  intro:
    "Здесь собраны музыка, релиз «Красный капюшон» и визуальные материалы FAIRYGLITCH.JS.",
  locale: "ru_RU",
  lang: "ru",
  themeColor: "#050507",
  keywords: [
    "FAIRYGLITCH.JS",
    "FAIRYGLITCH",
    "Красный капюшон",
    "AI-артист",
    "AI artist",
    "dark ethereal",
    "glitch-chic",
    "глитч",
    "Яндекс Музыка",
    "электронная музыка",
    "визуал",
  ],
  images: {
    hero: "/images/hero-banner.jpg",
    vkCover: "/images/vk-cover.jpg",
    og: "/images/og-cover.jpg",
    ogFallback: "/images/vk-cover.jpg",
    ribbons: "/images/bg-ribbons.jpg",
    eclipse: "/images/bg-eclipse-water.jpg",
    portrait: "/images/portrait-black.jpg",
    portraitAlt: "/images/portrait-black2.jpg",
    tulle: "/images/portrait-tulle.jpg",
    release: "/images/oblogakk.jpg",
    /** Обложка предстоящего релиза «Алхимия души»: положите файл сюда. */
    upcoming: "/images/alchemy-cover.jpg",
    /** QR-код для поддержки (страница /about): положите файл сюда. */
    supportQr: "/images/support-qr.png",
  },
  stats: {
    vkFollowers: 78,
  },
  embedUrl: envValue(
    process.env.NEXT_PUBLIC_YANDEX_MUSIC_EMBED_URL,
    "https://music.yandex.ru/iframe/playlist/julsaharova2019/1000?theme=rzt",
  ),
  embedHeight:
    Number.isFinite(embedHeightValue) && embedHeightValue >= 120
      ? Math.min(Math.round(embedHeightValue), 900)
      : 560,
} as const;

export const socials = {
  yandexMusic: {
    key: "yandex-music",
    label: "Яндекс Музыка",
    handle: "FAIRYGLITCH.JS",
    href: envValue(
      process.env.NEXT_PUBLIC_YANDEX_MUSIC_URL,
      "https://music.yandex.ru/artist/25409560",
    ),
  },
  vk: {
    key: "vk",
    label: "VK",
    handle: "fairyglitchjs",
    href: envValue(process.env.NEXT_PUBLIC_VK_URL, "https://vk.ru/fairyglitchjs"),
  },
  telegram: {
    key: "telegram",
    label: "Telegram",
    handle: "@fairyglitchJS",
    href: envValue(
      process.env.NEXT_PUBLIC_TELEGRAM_URL,
      "https://t.me/fairyglitchJS",
    ),
  },
  instagram: {
    key: "instagram",
    label: "Instagram",
    handle: "@fairyglitch.js",
    href: envValue(
      process.env.NEXT_PUBLIC_INSTAGRAM_URL,
      "https://www.instagram.com/fairyglitch.js?knvt=MThjdzJmYnZlem40cg==",
    ),
  },
} as const;

/**
 * Страницы сайта (кроме главной). Используются в шапке, футере и карте сайта.
 */
export const sitePages = [
  { href: "/music", label: "Музыка", index: "01", description: "Релизы и плеер" },
  { href: "/clips", label: "Клипы", index: "02", description: "Видео" },
  { href: "/gallery", label: "Галерея", index: "03", description: "Кадры" },
  { href: "/about", label: "Обо мне", index: "04", description: "Манифест и поддержка" },
] as const;

export type MusicPlatform = {
  id: string;
  label: string;
  /** Короткая подпись под названием: тип площадки. */
  kind: string;
  href: string;
};

/** Публичная страница плейлиста «все треки» на Яндекс Музыке. */
const PLAYLIST_URL = "https://music.yandex.ru/users/julsaharova2019/playlists/1000";

/**
 * Площадки, где можно слушать FAIRYGLITCH.JS.
 * Порядок — по популярности: сначала Яндекс Музыка, VK Музыка, Звук и КИОН,
 * затем мировые сервисы. Ссылки можно заменить через env.
 * Последний пункт — плейлист со всеми треками на Яндекс Музыке.
 */
export const musicPlatforms: MusicPlatform[] = [
  {
    id: "yandex-music",
    label: "Яндекс Музыка",
    kind: "Стриминг · Россия",
    href: socials.yandexMusic.href,
  },
  {
    id: "vk-music",
    label: "VK Музыка",
    kind: "Стриминг · Россия",
    href: envValue(
      process.env.NEXT_PUBLIC_VK_MUSIC_URL,
      "https://vk.ru/artist/3085356809843709861",
    ),
  },
  {
    id: "zvuk",
    label: "Звук",
    kind: "Стриминг · Россия",
    href: envValue(
      process.env.NEXT_PUBLIC_ZVUK_URL,
      "https://zvuk.com/artist/214093493",
    ),
  },
  {
    id: "kion-music",
    label: "КИОН Музыка",
    kind: "Стриминг · Россия",
    href: envValue(
      process.env.NEXT_PUBLIC_KION_URL,
      "https://music.mts.ru/artist/25409560",
    ),
  },
  {
    id: "apple-music",
    label: "Apple Music",
    kind: "Стриминг · мир",
    href: envValue(
      process.env.NEXT_PUBLIC_APPLE_MUSIC_URL,
      "https://music.apple.com/ru/artist/fairyglitch-js/1878505382",
    ),
  },
  {
    id: "spotify",
    label: "Spotify",
    kind: "Стриминг · мир",
    href: envValue(
      process.env.NEXT_PUBLIC_SPOTIFY_URL,
      "https://open.spotify.com/search/FAIRYGLITCH.JS",
    ),
  },
  {
    id: "youtube-music",
    label: "YouTube Music",
    kind: "Стриминг · мир",
    href: envValue(
      process.env.NEXT_PUBLIC_YOUTUBE_MUSIC_URL,
      "https://music.youtube.com/search?q=FAIRYGLITCH.JS",
    ),
  },
  {
    id: "yandex-playlist",
    label: "Плейлист · все треки",
    kind: "Плейлист · Яндекс Музыка",
    href: PLAYLIST_URL,
  },
];

export type ClipSlot = {
  id: string;
  title: string;
  meta: string;
  /** Подпись-заглушка для описания будущего клипа. */
  note: string;
};

/**
 * Слоты раздела «Клипы». Пока это заглушки: вертикальные карточки-превью,
 * в которые позже встанут видео.
 */
export const clipSlots: ClipSlot[] = [
  { id: "01", title: "Клип 01", meta: "Видео · скоро", note: "Вертикальный клип" },
  { id: "02", title: "Клип 02", meta: "Видео · скоро", note: "Вертикальный клип" },
  { id: "03", title: "Клип 03", meta: "Видео · скоро", note: "Вертикальный клип" },
  { id: "04", title: "Клип 04", meta: "Видео · скоро", note: "Вертикальный клип" },
];

/**
 * Публичный плейлист «все треки» на Яндекс Музыке.
 * embedUrl — iframe-версия плейлиста (открывается без токена и авторизации).
 */
export const playlist = {
  ...playlistMeta,
  // trackId/albumId — ID из Яндекс Музыки; нужны, чтобы сайт мог управлять
  // воспроизведением через postMessage-протокол встроенного плеера.
  tracks: realityTracks,
};

/**
 * Готовит URL iframe-плеера: тёмная тема и origin сайта, которому плеер
 * разрешает управлять собой через postMessage.
 */
export function buildYandexEmbedSrc(embedUrl: string, parentOrigin: string): string {
  try {
    const url = new URL(embedUrl);
    if (!url.searchParams.has("theme")) url.searchParams.set("theme", "rzt");
    // display=bandlink-wiki — официальный режим встроенного плеера, в котором он
    // слушает команды родительской страницы (postMessage) и присылает READY/STATE.
    if (!url.searchParams.has("display")) url.searchParams.set("display", "bandlink-wiki");
    url.searchParams.set("parentOrigin", parentOrigin);
    return url.toString();
  } catch {
    return embedUrl;
  }
}

export function getYandexEmbedOrigin(embedUrl: string): string {
  try {
    return new URL(embedUrl).origin;
  } catch {
    return "https://music.yandex.ru";
  }
}

export const release = {
  title: "Красный капюшон",
  type: "EP",
  year: "2026",
  totalDuration: "20:04",
  cover: siteConfig.images.release,
  fallbackAccent: "#E11D48",
  // TODO: content — заменить на согласованное описание релиза (см. content/AUDIT.md).
  description:
    "EP «Красный капюшон»: пять треков. История релиза и подписи к трекам — на странице релиза.",
  // Порядок треков — как в истории релиза (от голоса Волка к центральному треку).
  // Длительности взяты из плейлиста (lib/site.ts → playlist).
  tracks: [
    { number: 1, title: "Облик хищника", duration: "3:42" },
    { number: 2, title: "Красная шапка (не та сказка)", duration: "3:33" },
    { number: 3, title: "Тень зверя", duration: "4:05" },
    { number: 4, title: "Когда ты Гримм...", duration: "4:17" },
    { number: 5, title: "Красный капюшон", duration: "4:27" },
  ],
} as const;

/**
 * Предстоящий релиз «Алхимия души». Дата пока не объявлена.
 * Обложка подхватится из siteConfig.images.upcoming, если файл существует;
 * иначе показывается аккуратный fallback-градиент.
 */
export const upcomingRelease = {
  title: "Алхимия души",
  type: "Релиз",
  status: "Дата не объявлена",
  // TODO: content — заменить на согласованное описание (см. content/AUDIT.md).
  description:
    "Предстоящий релиз. Дата, треклист и площадки будут объявлены позже.",
  cover: siteConfig.images.upcoming,
} as const;

/**
 * Текст манифеста: используется на главной и на странице «Обо мне».
 * TODO: content — прежний текст заменён нейтральной заглушкой до получения
 * авторской версии (см. content/AUDIT.md).
 */
export const manifestoParagraphs = [
  "Здесь будет авторский текст манифеста.",
  "Раздел готовится к публикации.",
];

// TODO: content — заполнить подтверждёнными формулировками артиста.
export const manifestoFacts = [
  { term: "Практика", value: "уточняется" },
  { term: "Метод", value: "уточняется" },
];

export type SupportLink = {
  id: string;
  label: string;
  kind: string;
  href: string;
};

/**
 * Ссылки на чаевые для блока «Поддержать» на странице /about.
 * Добавьте сюда объекты { id, label, kind, href } — блок обновится сам.
 * QR-код берётся из siteConfig.images.supportQr (public/images/support-qr.png).
 */
export const supportLinks: SupportLink[] = [];

export type GallerySlot = {
  id: string;
  /** Имя файла без расширения в public/images/gallery/. */
  basename: string;
  alt: string;
  caption: string;
  meta: string;
  tile: string;
};

/**
 * Слоты галереи. Положите файл с именем basename в public/images/gallery/
 * (jpg, jpeg, png, webp или avif) — он автоматически заменит заглушку.
 */
export const gallerySlots: GallerySlot[] = [
  {
    id: "01",
    basename: "photo-01",
    alt: "Кадр галереи 01",
    caption: "Кадр 01",
    meta: "Фото · скоро",
    tile: "col-span-2 row-span-2",
  },
  {
    id: "02",
    basename: "photo-02",
    alt: "Кадр галереи 02",
    caption: "Кадр 02",
    meta: "Фото · скоро",
    tile: "col-span-1 row-span-2",
  },
  {
    id: "03",
    basename: "photo-03",
    alt: "Кадр галереи 03",
    caption: "Кадр 03",
    meta: "Фото · скоро",
    tile: "col-span-1 row-span-1",
  },
  {
    id: "04",
    basename: "photo-04",
    alt: "Кадр галереи 04",
    caption: "Кадр 04",
    meta: "Фото · скоро",
    tile: "col-span-1 row-span-1",
  },
];

export type ReleaseTrack = (typeof release.tracks)[number];

/**
 * Добавляет UTM-метки к любой внешней ссылке.
 * Внутренние ссылки и некорректные URL возвращаются без изменений.
 */
export function buildUtmLink(
  url: string,
  campaign = "site",
  content?: string,
): string {
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) return url;
    parsed.searchParams.set("utm_source", "fairyglitch.site");
    parsed.searchParams.set("utm_medium", "website");
    parsed.searchParams.set("utm_campaign", campaign);
    if (content) parsed.searchParams.set("utm_content", content);
    return parsed.toString();
  } catch {
    return url;
  }
}
