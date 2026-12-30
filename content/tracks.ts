import { releaseStory } from "./release-story";

/**
 * Модель данных трека для «компилятора реальности».
 *
 * ВАЖНО: trackId/albumId/названия/длительности взяты из публичного плейлиста
 * FAIRYGLITCH.JS на Яндекс.Музыке (lib/site.ts → playlist). BPM и mood не
 * выдумываем: пока их нет — null, а визуальный отклик строится органически
 * от seed (см. lib/reality.ts → simulatedTempo).
 *
 * description заполняется ТОЛЬКО реальными авторскими подписями (из
 * content/release-story.ts). Для остальных треков — undefined.
 */
export type Track = {
  id: string;
  number: number;
  title: string;
  duration: string;
  /** ID из Яндекс.Музыки — для postMessage PLAY_QUEUE. */
  trackId: string;
  /** ID альбома из Яндекс.Музыки. */
  albumId: string;
  releaseId?: string | null;
  yandexUrl: string;
  yandexEmbedUrl: string;
  bpm: number | null;
  mood: string | null;
  palette: string[];
  seed: string;
  description?: string;
  isPlaceholder?: boolean;
};

type TrackSeed = {
  id: string;
  number: number;
  title: string;
  duration: string;
  trackId: string;
  albumId: string;
  releaseId?: string | null;
  seed: string;
  palette: string[];
  /** Номер трека в релизе «Красный капюшон» (для авторской подписи). */
  releaseNumber?: number;
};

const RED_HOOD_ALBUM = "41377507";

const trackSeeds: TrackSeed[] = [
  {
    id: "red-hood",
    number: 1,
    title: "Красный капюшон",
    duration: "4:27",
    trackId: "149794501",
    albumId: RED_HOOD_ALBUM,
    releaseId: "red-hood",
    seed: "red-hood",
    palette: ["#E11D48", "#FB7185", "#C9D8FF", "#FFE4E6"],
    releaseNumber: 5,
  },
  {
    id: "when-you-grimm",
    number: 2,
    title: "Когда ты Гримм...",
    duration: "4:17",
    trackId: "149794506",
    albumId: RED_HOOD_ALBUM,
    releaseId: "red-hood",
    seed: "when-you-grimm",
    palette: ["#C9D8FF", "#8EA2D9", "#E11D48", "#F4F6FA"],
    releaseNumber: 4,
  },
  {
    id: "shadow-beast",
    number: 3,
    title: "Тень зверя",
    duration: "4:05",
    trackId: "149794507",
    albumId: RED_HOOD_ALBUM,
    releaseId: "red-hood",
    seed: "shadow-beast",
    palette: ["#A855F7", "#C084FC", "#E11D48", "#EDE9FE"],
    releaseNumber: 3,
  },
  {
    id: "star-bridge",
    number: 4,
    title: "Звёздный мост",
    duration: "5:18",
    trackId: "148509720",
    albumId: "40796082",
    releaseId: null,
    seed: "star-bridge",
    palette: ["#7DD3FC", "#60A5FA", "#C9D8FF", "#E0F2FE"],
  },
  {
    id: "red-cap",
    number: 5,
    title: "Красная шапка (не та сказка)",
    duration: "3:33",
    trackId: "149794509",
    albumId: RED_HOOD_ALBUM,
    releaseId: "red-hood",
    seed: "red-cap-not-that-tale",
    palette: ["#F472B6", "#FB7185", "#C9D8FF", "#FCE7F3"],
    releaseNumber: 2,
  },
  {
    id: "predator-form",
    number: 6,
    title: "Облик хищника",
    duration: "3:42",
    trackId: "149794503",
    albumId: RED_HOOD_ALBUM,
    releaseId: "red-hood",
    seed: "predator-form",
    palette: ["#E11D48", "#C9D8FF", "#8EA2D9", "#FFE4E6"],
    releaseNumber: 1,
  },
  {
    id: "vasilisa-speak",
    number: 7,
    title: "Василиса, говори!",
    duration: "2:45",
    trackId: "147834640",
    albumId: "40496821",
    releaseId: null,
    seed: "vasilisa-speak",
    palette: ["#93C5FD", "#C9D8FF", "#E11D48", "#F8FAFC"],
  },
  {
    id: "pride",
    number: 8,
    title: "Гордость",
    duration: "2:43",
    trackId: "148509671",
    albumId: "40796041",
    releaseId: null,
    seed: "pride",
    palette: ["#C9D8FF", "#A855F7", "#E11D48", "#F4F6FA"],
  },
  {
    id: "race",
    number: 9,
    title: "Гонка",
    duration: "4:29",
    trackId: "148732374",
    albumId: "40898047",
    releaseId: null,
    seed: "race",
    palette: ["#FB7185", "#7DD3FC", "#C9D8FF", "#FFE4E6"],
  },
  {
    id: "fear",
    number: 10,
    title: "Страх",
    duration: "3:57",
    trackId: "148732373",
    albumId: "40898045",
    releaseId: null,
    seed: "fear",
    palette: ["#8EA2D9", "#C9D8FF", "#E11D48", "#F4F6FA"],
  },
  {
    id: "vasilisa-wise-2",
    number: 11,
    title: "Василиса премудрая 2.0",
    duration: "2:54",
    trackId: "147834472",
    albumId: "40496671",
    releaseId: null,
    seed: "vasilisa-wise-2",
    palette: ["#C084FC", "#7DD3FC", "#E11D48", "#EDE9FE"],
  },
];

export const tracks: Track[] = trackSeeds.map((seed) => {
  const yandexUrl = `https://music.yandex.ru/album/${seed.albumId}/track/${seed.trackId}`;
  const yandexEmbedUrl = `https://music.yandex.ru/iframe/track/${seed.trackId}/${seed.albumId}?theme=rzt`;
  const description =
    typeof seed.releaseNumber === "number"
      ? releaseStory.trackNotes[seed.releaseNumber]
      : undefined;

  return {
    id: seed.id,
    number: seed.number,
    title: seed.title,
    duration: seed.duration,
    trackId: seed.trackId,
    albumId: seed.albumId,
    releaseId: seed.releaseId ?? null,
    yandexUrl,
    yandexEmbedUrl,
    // TODO: content — заполнить реальными BPM/mood, когда артист их подтвердит.
    bpm: null,
    mood: null,
    palette: seed.palette,
    seed: seed.seed,
    description,
  };
});

export const tracksById: Record<string, Track> = Object.fromEntries(
  tracks.map((track) => [track.id, track]),
);

export const playlistMeta = {
  title: "Fairyglitch.Js",
  url: "https://music.yandex.ru/users/julsaharova2019/playlists/1000",
  embedUrl:
    "https://music.yandex.ru/iframe/playlist/julsaharova2019/1000?theme=rzt",
  trackCount: tracks.length,
  totalDuration: "42:11",
  year: "2026",
} as const;
