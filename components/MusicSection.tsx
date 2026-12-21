"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Heart,
  ListMusic,
  Loader2,
  Menu,
  Pause,
  Play,
  Share2,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import ArtImage from "./ArtImage";
import PlayerWaves from "./PlayerWaves";
import {
  buildYandexEmbedSrc,
  getYandexEmbedOrigin,
  playlist,
  release,
  siteConfig,
} from "@/lib/site";

type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

const STATUS_LABELS: Record<PlayerStatus, string> = {
  idle: `Плейлист · ${playlist.trackCount} треков · ${playlist.totalDuration}`,
  loading: "Загрузка…",
  playing: "Сейчас играет",
  paused: "Пауза",
  ended: "Трек завершён",
  error: "Плеер недоступен",
};

const STATUS_MAP: Record<string, PlayerStatus> = {
  IDLE: "idle",
  LOADING: "loading",
  PLAYING: "playing",
  PAUSED: "paused",
  STOPPED: "idle",
  ENDED: "ended",
  ERROR: "error",
};

const QUEUE_ID = "fairyglitch-site";
const EMBED_ORIGIN = getYandexEmbedOrigin(siteConfig.embedUrl);

/** Светящиеся частицы, всплывающие поверх обложки во время воспроизведения. */
const MUSIC_PARTICLES = Array.from({ length: 14 }, (_, index) => ({
  left: 7 + ((index * 37 + 9) % 86),
  size: 2 + (index % 3),
  delay: ((index * 13) % 47) / 10,
  duration: 4.6 + ((index * 7) % 30) / 10,
  drift: (index % 2 === 0 ? 1 : -1) * (8 + ((index * 5) % 26)),
}));

function durationToSeconds(duration: string): number {
  const [minutes, seconds] = duration.split(":").map(Number);
  return (minutes || 0) * 60 + (seconds || 0);
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
}

export default function MusicSection({
  coverSrc = null,
  artSrc = null,
}: {
  /** Существующий путь к обложке релиза; null — показать fallback без запроса. */
  coverSrc?: string | null;
  /** Картинка-обложка плеера (og-cover); null — без изображения. */
  artSrc?: string | null;
}) {
  const [liked, setLiked] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  // Состояние плеера (синхронизируется с iframe Яндекс Музыки через postMessage).
  const [frameSrc, setFrameSrc] = useState<string | null>(null);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const toastTimer = useRef<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const statusRef = useRef<PlayerStatus>("idle");
  const activeIndexRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const readyRef = useRef(false);
  const pendingRef = useRef<(() => void) | null>(null);
  const pendingTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const updateStatus = useCallback((next: PlayerStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  // iframe получает origin сайта, чтобы принимать команды от нашего плеера.
  useEffect(() => {
    setFrameSrc(buildYandexEmbedSrc(siteConfig.embedUrl, window.location.origin));
  }, []);

  useEffect(() => {
    try {
      setLiked(window.localStorage.getItem("fg:liked:red-hood") === "1");
    } catch {
      // Приватный режим — просто не сохраняем лайк.
    }

    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
    };
  }, []);

  const postToPlayer = useCallback((message: Record<string, unknown>): boolean => {
    const target = iframeRef.current?.contentWindow;
    if (!target) return false;
    target.postMessage({ source: "EXTERNAL_PLAYER", ...message }, EMBED_ORIGIN);
    return true;
  }, []);

  /** Запускает плейлист с выбранного трека через PLAY_QUEUE. */
  const playIndex = useCallback(
    (index: number) => {
      const safeIndex = Math.max(0, Math.min(index, playlist.tracks.length - 1));
      activeIndexRef.current = safeIndex;
      setActiveIndex(safeIndex);
      elapsedRef.current = 0;
      setElapsed(0);
      updateStatus("loading");

      const send = () => {
        postToPlayer({
          type: "PLAY_QUEUE",
          payload: {
            queueId: QUEUE_ID,
            tracks: playlist.tracks.map((track) => ({
              trackId: track.trackId,
              albumId: track.albumId,
              title: track.title,
            })),
            startIndex: safeIndex,
          },
        });
      };

      if (readyRef.current) {
        send();
        return;
      }

      pendingRef.current = send;
      if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = window.setTimeout(() => {
        if (!readyRef.current) {
          pendingRef.current = null;
          updateStatus("error");
          showToast("Плеер не загрузился — попробуйте обновить страницу");
        }
      }, 8000);
    },
    [postToPlayer, showToast, updateStatus],
  );

  const togglePlay = useCallback(() => {
    const current = statusRef.current;

    if (current === "playing" || current === "loading") {
      postToPlayer({ type: "PAUSE" });
      updateStatus("paused");
      return;
    }

    if (current === "paused") {
      postToPlayer({ type: "RESUME" });
      updateStatus("playing");
      return;
    }

    playIndex(activeIndexRef.current ?? 0);
  }, [playIndex, postToPlayer, updateStatus]);

  const skipTrack = useCallback(
    (direction: 1 | -1) => {
      const current = statusRef.current;
      const hasQueue =
        current === "playing" || current === "paused" || current === "loading";

      if (hasQueue) {
        postToPlayer({
          type: direction > 0 ? "NEXT_TRACK" : "PREVIOUS_TRACK",
        });
        return;
      }

      // Плеер ещё не запущен — просто выбираем трек, который заиграет по Play.
      const count = playlist.tracks.length;
      const base = activeIndexRef.current ?? 0;
      const next = (base + direction + count) % count;
      activeIndexRef.current = next;
      setActiveIndex(next);
      elapsedRef.current = 0;
      setElapsed(0);
    },
    [postToPlayer],
  );

  // Слушаем сообщения встроенного плеера: READY / STATE / ERROR.
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const source = iframeRef.current?.contentWindow;
      if (!source || event.source !== source || event.origin !== EMBED_ORIGIN) {
        return;
      }

      const data = event.data as
        | {
            source?: string;
            type?: string;
            payload?: {
              code?: string;
              currentTrack?: { trackId?: string | number } | null;
              status?: string;
            };
          }
        | null
        | undefined;

      if (!data || data.source !== "YANDEX_MUSIC") return;

      if (data.type === "READY") {
        readyRef.current = true;
        if (pendingTimerRef.current) {
          window.clearTimeout(pendingTimerRef.current);
          pendingTimerRef.current = null;
        }
        const pending = pendingRef.current;
        pendingRef.current = null;
        pending?.();
        return;
      }

      if (data.type === "ERROR") {
        pendingRef.current = null;
        updateStatus("error");
        showToast(
          data.payload?.code === "UNAVAILABLE"
            ? "Плеер недоступен — откройте плейлист на Яндекс Музыке"
            : "Не удалось запустить воспроизведение",
        );
        return;
      }

      if (data.type !== "STATE" || !data.payload) return;

      const nextStatus = STATUS_MAP[data.payload.status ?? ""] ?? "idle";
      const trackId = data.payload.currentTrack?.trackId;

      if (trackId !== undefined && trackId !== null) {
        const index = playlist.tracks.findIndex(
          (track) => track.trackId === String(trackId),
        );
        if (index >= 0 && index !== activeIndexRef.current) {
          activeIndexRef.current = index;
          setActiveIndex(index);
          elapsedRef.current = 0;
          setElapsed(0);
        }
      }

      statusRef.current = nextStatus;
      setStatus(nextStatus);

      if (nextStatus === "ended" && activeIndexRef.current !== null) {
        const duration = durationToSeconds(
          playlist.tracks[activeIndexRef.current].duration,
        );
        elapsedRef.current = duration;
        setElapsed(duration);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [showToast, updateStatus]);

  // Пока трек играет — плавно ведём прогресс по локальному таймеру.
  useEffect(() => {
    if (status !== "playing") return;

    let last = performance.now();
    const duration =
      activeIndex !== null
        ? durationToSeconds(playlist.tracks[activeIndex].duration)
        : 0;

    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;
      const next =
        duration > 0
          ? Math.min(elapsedRef.current + delta, duration)
          : elapsedRef.current + delta;
      elapsedRef.current = next;
      setElapsed(next);
    }, 250);

    return () => window.clearInterval(interval);
  }, [status, activeIndex]);

  useEffect(() => {
    if (!panelOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanelOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [panelOpen]);

  const toggleLike = () => {
    setLiked((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem("fg:liked:red-hood", next ? "1" : "0");
      } catch {
        // Игнорируем недоступное хранилище.
      }
      showToast(next ? "Добавлено в избранное" : "Убрано из избранного");
      return next;
    });
  };

  const handleShare = async () => {
    const shareData = {
      title: `FAIRYGLITCH.JS — ${release.title}`,
      text: "Слушай FAIRYGLITCH.JS: «Красный капюшон» и все треки",
      url: window.location.href,
    };

    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    const copied = await copyToClipboard(shareData.url);
    showToast(copied ? "Ссылка скопирована" : "Не удалось скопировать ссылку");
  };

  const handleSelectTrack = (index: number) => {
    const current = statusRef.current;
    if (
      index === activeIndexRef.current &&
      (current === "playing" || current === "paused" || current === "loading")
    ) {
      togglePlay();
      return;
    }
    playIndex(index);
  };

  const currentIndex = activeIndex ?? 0;
  const currentTrack = playlist.tracks[currentIndex];
  const durationSec = durationToSeconds(currentTrack.duration);
  const isPlaying = status === "playing";
  const isLoading = status === "loading";
  const progress =
    durationSec > 0 ? Math.min(100, (elapsed / durationSec) * 100) : 0;
  const shownTitle = activeIndex === null ? playlist.title : currentTrack.title;
  const statusLabel = STATUS_LABELS[status];

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <motion.article
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card halo-glow relative flex min-w-0 flex-col overflow-hidden rounded-[2rem] p-5 sm:p-7 lg:col-span-5"
      >
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="relative w-full sm:w-[46%] sm:shrink-0">
            <div className="relative aspect-square overflow-hidden rounded-[1.4rem] border border-white/10">
              <ArtImage
                src={coverSrc}
                alt="Обложка релиза «Красный капюшон»: фигура в красном капюшоне на чёрном фоне"
                fill
                sizes="(max-width: 639px) 88vw, 300px"
                className="absolute inset-0"
                fallbackLabel="Красный капюшон"
                fallbackAccent="red"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,7,0.05)_0%,rgba(5,5,7,0.15)_55%,rgba(5,5,7,0.82)_100%)]"
              />
              <span className="absolute left-4 top-4 rounded-full border border-accent/40 bg-accent/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-accent backdrop-blur">
                {release.type} · {release.year}
              </span>
            </div>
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
              <span>{release.tracks.length} трека</span>
              <span className="text-white/20">/</span>
              <span>{release.totalDuration}</span>
              <span className="text-white/20">/</span>
              <span>AI-ARTIST</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-auto sm:pt-6">
              <button
                type="button"
                onClick={toggleLike}
                aria-pressed={liked}
                aria-label={
                  liked ? "Убрать из избранного" : "Добавить в избранное"
                }
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  liked
                    ? "border-accent/50 bg-accent/15 text-accent"
                    : "border-white/12 text-muted hover:border-white/25 hover:text-text"
                }`}
              >
                <Heart
                  className={`size-3.5 ${liked ? "fill-current" : ""}`}
                  aria-hidden
                />
                {liked ? "В избранном" : "Лайк"}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:border-white/25 hover:text-text"
              >
                <Share2 className="size-3.5" aria-hidden />
                Шеринг
              </button>
            </div>
          </div>
        </div>

        <div className="mt-7 border-t border-white/8 pt-4">
          <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
            <ListMusic className="size-3.5 text-accent" aria-hidden />
            Треклист релиза
          </p>
          <ol className="mt-2 space-y-0.5">
            {release.tracks.map((track) => (
              <li
                key={track.number}
                className="flex items-center gap-3 rounded-xl px-2 py-2.5"
              >
                <span className="w-5 font-mono text-[10px] tabular-nums text-muted">
                  {String(track.number).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-text/90">
                  {track.title}
                </span>
                <span className="font-mono text-[10px] tabular-nums text-muted">
                  {track.duration}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/70">
          Все {playlist.trackCount} треков — в плеере справа
        </p>
      </motion.article>

      <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
        {/* КАСТОМНЫЙ ПЛЕЕР ПОВЕРХ ОБЛОЖКИ */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card halo-glow relative z-30 min-w-0 rounded-[2rem]"
        >
          {/* Скрытый iframe Яндекс Музыки: только звук и события состояния */}
          {frameSrc ? (
            <iframe
              ref={iframeRef}
              src={frameSrc}
              title="Аудиодвижок Яндекс Музыки для плеера на сайте"
              aria-hidden="true"
              tabIndex={-1}
              allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture"
              allowFullScreen
              className="pointer-events-none absolute inset-0 z-0 size-full border-0 opacity-0"
            />
          ) : null}

          <div className="relative z-10 aspect-[5/4] w-full overflow-hidden rounded-[2rem] sm:aspect-[16/10]">
            <ArtImage
              src={artSrc}
              alt="Обложка плеера FAIRYGLITCH.JS: надпись на тёмном фоне с тонкими серебристыми лентами света"
              fill
              sizes="(max-width: 1023px) 92vw, 56vw"
              className="absolute inset-0"
              imageClassName="scale-[1.01]"
              fallbackLabel="FAIRYGLITCH.JS"
            />

            {/* Затемнение снизу под панель управления и сверху под заголовок */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-bg via-bg/70 to-transparent"
            />

            {/* Анимация «музыка играет»: плавно проявляется и исчезает */}
            <div
              aria-hidden
              data-playing={isPlaying ? "true" : "false"}
              className={`pointer-events-none absolute inset-0 z-[5] transition-opacity duration-700 ease-out ${
                isPlaying ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="music-aura absolute inset-0" />

              {/* Серебристые волны-ленты вокруг надписи FAIRYGLITCH.JS */}
              <PlayerWaves />

              <div className="music-sheen absolute inset-0" />

              {MUSIC_PARTICLES.map((particle, index) => (
                <span
                  key={index}
                  className="music-particle absolute bottom-[22%] rounded-full bg-halo/85 shadow-[0_0_10px_2px_rgba(201,216,255,0.6)]"
                  style={
                    {
                      left: `${particle.left}%`,
                      width: `${particle.size}px`,
                      height: `${particle.size}px`,
                      animationDelay: `${particle.delay}s`,
                      animationDuration: `${particle.duration}s`,
                      "--drift": `${particle.drift}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>

          {/* Верхняя строка: статус и текущий трек */}
            <div className="absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-bg/85 via-bg/40 to-transparent p-4 pb-12 sm:p-5 sm:pb-14">
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-halo">
                  <span
                    aria-hidden
                    className={`size-1.5 shrink-0 rounded-full transition-colors ${
                      isPlaying
                        ? "bg-accent shadow-[0_0_10px_2px_rgba(225,29,72,0.85)]"
                        : status === "error"
                          ? "bg-accent/60"
                          : "bg-halo/50"
                    }`}
                  />
                  <span className="truncate">{statusLabel}</span>
                </p>
                <p className="mt-1.5 truncate font-display text-base font-semibold text-text drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] sm:text-xl">
                  {shownTitle}
                </p>
              </div>
            </div>

            {/* Панель управления */}
            <div className="absolute inset-x-3 bottom-3 z-20 sm:inset-x-5 sm:bottom-5">
              <div className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-bg/65 px-2 py-2 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:gap-2.5 sm:px-3 sm:py-2.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={
                    isPlaying || isLoading
                      ? "Пауза"
                      : "Воспроизвести плейлист"
                  }
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white shadow-[0_0_28px_-4px_rgba(225,29,72,0.85)] transition-transform hover:scale-105 focus-visible:scale-105 sm:size-11"
                >
                  {isLoading ? (
                    <Loader2 className="size-[18px] animate-spin" aria-hidden />
                  ) : isPlaying ? (
                    <Pause className="size-[18px]" aria-hidden />
                  ) : (
                    <Play className="ml-0.5 size-[18px]" aria-hidden />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => skipTrack(-1)}
                  aria-label="Предыдущий трек"
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white/8 hover:text-text sm:size-9"
                >
                  <SkipBack className="size-4" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => skipTrack(1)}
                  aria-label="Следующий трек"
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white/8 hover:text-text sm:size-9"
                >
                  <SkipForward className="size-4" aria-hidden />
                </button>

                <div className="min-w-0 flex-1 pl-0.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase leading-none tabular-nums text-muted">
                    <span>{formatTime(elapsed)}</span>
                    <span>{currentTrack.duration}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Прогресс трека"
                    aria-valuemin={0}
                    aria-valuemax={Math.round(durationSec)}
                    aria-valuenow={Math.min(
                      Math.round(elapsed),
                      Math.round(durationSec),
                    )}
                    className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/12"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-halo/70 via-halo to-accent transition-[width] duration-300 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPanelOpen((open) => !open)}
                  aria-label={
                    panelOpen ? "Скрыть список треков" : "Показать список треков"
                  }
                  aria-expanded={panelOpen}
                  aria-controls="player-tracklist"
                  className={`grid size-9 shrink-0 place-items-center rounded-full border transition-colors ${
                    panelOpen
                      ? "border-halo/45 bg-halo/10 text-halo"
                      : "border-white/10 text-muted hover:border-white/25 hover:text-text"
                  }`}
                >
                  {panelOpen ? (
                    <X className="size-4" aria-hidden />
                  ) : (
                    <Menu className="size-4" aria-hidden />
                  )}
                </button>
              </div>
            </div>

          {/* Раскрывающийся список треков */}
          <AnimatePresence initial={false}>
            {panelOpen ? (
              <motion.div
                key="tracklist"
                id="player-tracklist"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-t border-white/8"
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3 sm:px-5">
                  <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-halo">
                    <ListMusic className="size-3.5" aria-hidden />
                    Плейлист · {playlist.trackCount} треков ·{" "}
                    {playlist.totalDuration}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(false)}
                    aria-label="Скрыть список треков"
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-white/10 text-muted transition-colors hover:border-white/25 hover:text-text"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </div>

                <ol className="grid gap-1 p-3 sm:grid-cols-2 sm:p-4">
                  {playlist.tracks.map((track, index) => {
                    const isCurrent = activeIndex === index;
                    const isCurrentPlaying = isCurrent && isPlaying;

                    return (
                      <li key={track.number}>
                        <button
                          type="button"
                          onClick={() => handleSelectTrack(index)}
                          aria-label={`${
                            isCurrentPlaying ? "Пауза" : "Включить трек"
                          }: ${track.title}`}
                          className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                            isCurrent
                              ? "bg-white/[0.06]"
                              : "hover:bg-white/[0.04]"
                          }`}
                        >
                          <span className="grid w-5 shrink-0 place-items-center font-mono text-[10px] tabular-nums text-muted">
                            {isCurrentPlaying ? (
                              <span
                                aria-hidden
                                className="flex h-3.5 items-end gap-[2px] text-accent"
                              >
                                <span className="eq-bar h-full w-[2px] rounded-full bg-current" />
                                <span className="eq-bar h-full w-[2px] rounded-full bg-current" />
                                <span className="eq-bar h-full w-[2px] rounded-full bg-current" />
                              </span>
                            ) : (
                              String(track.number).padStart(2, "0")
                            )}
                          </span>
                          <span
                            className={`min-w-0 flex-1 truncate text-sm ${
                              isCurrent
                                ? "font-medium text-halo"
                                : "text-text/90 group-hover:text-text"
                            }`}
                          >
                            {track.title}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted">
                            {track.duration}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>

        {/* Паспорт плейлиста: короткая справка без переходов на площадки */}
        <div className="glass-card min-w-0 rounded-[2rem] p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">
            Паспорт плейлиста
          </p>
          <dl className="mt-5 grid grid-cols-3 divide-x divide-white/8 text-center">
            <div className="px-2">
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Треки
              </dt>
              <dd className="mt-1.5 font-display text-xl font-semibold">
                {String(playlist.trackCount).padStart(2, "0")}
              </dd>
            </div>
            <div className="px-2">
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Время
              </dt>
              <dd className="mt-1.5 font-display text-xl font-semibold">
                {playlist.totalDuration}
              </dd>
            </div>
            <div className="px-2">
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Год
              </dt>
              <dd className="mt-1.5 font-display text-xl font-semibold">
                {playlist.year}
              </dd>
            </div>
          </dl>
          <p className="mt-5 border-t border-white/8 pt-4 text-sm leading-relaxed text-muted">
            Плеер управляет плейлистом прямо на странице: play и пауза,
            переключение треков и выбор из списка. Все площадки — в меню
            «Где слушать» вверху страницы.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {toast ? (
          <motion.div
            key="toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 z-[85] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/12 bg-elevated/95 px-4 py-2.5 text-xs text-text shadow-xl backdrop-blur"
          >
            {toast.includes("скопирована") ? (
              <Check className="size-3.5 text-halo" aria-hidden />
            ) : toast.includes("избранное") ? (
              <Heart className="size-3.5 fill-accent text-accent" aria-hidden />
            ) : (
              <Copy className="size-3.5 text-muted" aria-hidden />
            )}
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
