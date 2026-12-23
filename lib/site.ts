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
  description:
    "Официальная витрина FAIRYGLITCH.JS: музыка вне жанров, глитч-эстетика и миры, собранные из фрагментов. Релиз «Красный капюшон», визуальный код и сигналы артиста.",
  shortDescription:
    "Музыка на стыке глитча, неона и цифровой нежности. Релизы, визуал и миры без названия.",
  intro:
    "Собираю реальность из фрагментов. Вне жанров, вне рамок. Каждый трек — диалог с нейросетью на языке образов. Добро пожаловать во вселенную, которой нет названия.",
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
  title: "Fairyglitch.Js",
  url: PLAYLIST_URL,
  embedUrl:
    "https://music.yandex.ru/iframe/playlist/julsaharova2019/1000?theme=rzt",
  trackCount: 11,
  totalDuration: "42:11",
  year: "2026",
  tracks: [
    // trackId/albumId — ID из Яндекс Музыки; нужны, чтобы сайт мог управлять
    // воспроизведением через postMessage-протокол встроенного плеера.
    { number: 1, title: "Красный капюшон", duration: "4:27", trackId: "149794501", albumId: "41377507" },
    { number: 2, title: "Когда ты Гримм...", duration: "4:17", trackId: "149794506", albumId: "41377507" },
    { number: 3, title: "Тень зверя", duration: "4:05", trackId: "149794507", albumId: "41377507" },
    { number: 4, title: "Звёздный мост", duration: "5:18", trackId: "148509720", albumId: "40796082" },
    { number: 5, title: "Красная шапка (не та сказка)", duration: "3:33", trackId: "149794509", albumId: "41377507" },
    { number: 6, title: "Облик хищника", duration: "3:42", trackId: "149794503", albumId: "41377507" },
    { number: 7, title: "Василиса, говори!", duration: "2:45", trackId: "147834640", albumId: "40496821" },
    { number: 8, title: "Гордость", duration: "2:43", trackId: "148509671", albumId: "40796041" },
    { number: 9, title: "Гонка", duration: "4:29", trackId: "148732374", albumId: "40898047" },
    { number: 10, title: "Страх", duration: "3:57", trackId: "148732373", albumId: "40898045" },
    { number: 11, title: "Василиса премудрая 2.0", duration: "2:54", trackId: "147834472", albumId: "40496671" },
  ],
} as const;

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
  description:
    "Пять треков о хищнике внутри и лесе, который помнит твоё имя. Тёмный эфир, красный акцент и голос, собранный из фрагментов.",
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
 * Страница релиза «Красный капюшон» (/music/red-hood):
 * подзаголовок, история создания и подписи к каждому треку.
 */
export const releaseStory = {
  subtitle: "Приглашение в сказку в алом свете",
  paragraphs: [
    "Всё началось с желания сделать трек. А вылилось в ныряние на глубину — с фольклором, Гриммом, сериалами и, конечно, психологией. К разбору сказок я подключила Натали (психолога и энергопрактика). Это было на 8 марта — мозги кипели, но было очень интересно.",
    "Я перебрала народные версии — там, где девочка ест плоть бабушки, не понимая, где волк — не зверь, а инициация. Разобрала Перро — с его виной жертвы и стихотворной моралью про мужчин-соблазнителей. Дошла до Гримм, где появляется охотник и надежда на чудо. А потом в дело вступили сериалы: «Гримм» и «Однажды в сказке». Их Красная Шапочка — не жертва, а носительница изначальной, древней, истинной силы, которая живёт внутри как неизведанное и самостоятельное начало.",
    "Так родились пять треков.",
  ],
  /** Подписи к трекам по номеру из release.tracks. */
  trackNotes: {
    1: 'Голос Волка. Того, кого назначили "монстром". Он не просил этой роли, но принял её.',
    2: "Крик из цифрового ада. Лайки как мед на нож, подписчики ждут крови, а ты просто хочешь выжить.",
    3: "Девочка, внутри которой живёт нечто древнее и дикое. Это не броня. Это вторая суть, которая просыпается в полночь и не спрашивает разрешения.",
    4: "Необычный человек, считая себя обычным, вдруг прозревает. Сказки бескомпромиссно входят в его реальность, красная шапочка здесь начало его истории.",
    5: "Центральный трек. Девочка снимает повязку, идёт в пасть, съедает страх и возвращается чудовищем. Но не тем, которого боялись. Тем, кто сам выбирает, кем быть.",
  } as Record<number, string>,
  afterwordQuestion: "О чём этот альбом?",
  afterword:
    "Может, о том, как жертва узнаёт, что «жертва» — это всего лишь стереотип. И нет ни жертвы, ни хищника по отдельности. Что Это - единое целое. Что красный капюшон — не предупреждение, а боевое знамя.",
  signature: [
    "FAIRYGLITCH.JS.",
    "Красный капюшон — мой боевой.",
    "Я сама себе лес.",
    "Я сама собой.",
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
  description:
    "Следующая глава мира без названия. Новый релиз уже в работе — дата, треклист и площадки появятся позже.",
  cover: siteConfig.images.upcoming,
} as const;

/** Текст манифеста: используется на главной и на странице «Обо мне». */
export const manifestoParagraphs = [
  "Я не пишу песни в привычном смысле — я компилирую чувства. Нейросеть здесь соавтор, глитч — почерк, тишина — самый громкий инструмент. Реальность собирается из фрагментов: холодного гало, светлого шума и красного акцента на чёрном.",
  "FAIRYGLITCH.JS — не проект о технологиях. Это способ говорить о нежности, хищности и памяти голосом, которого ещё не существовало. Вне жанров, вне рамок, вне готовых ответов.",
];

export const manifestoFacts = [
  { term: "Практика", value: "AI-art · sound · visual" },
  { term: "Метод", value: "фрагменты → глитч → сборка" },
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
