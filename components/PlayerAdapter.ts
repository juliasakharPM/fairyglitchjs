"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { Track } from "@/content/tracks";
import {
  buildYandexEmbedSrc,
  getYandexEmbedOrigin,
  siteConfig,
} from "@/lib/site";

export type PlayerStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "ended"
  | "error"
  | "fallback";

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
const READY_TIMEOUT_MS = 8000;

function durationToSeconds(duration: string): number {
  const [minutes, seconds] = duration.split(":").map(Number);
  return (minutes || 0) * 60 + (seconds || 0);
}

type UseYandexPlayerOptions = {
  /** Видимый интерактивный iframe, который остаётся рабочим сам по себе. */
  iframeRef: RefObject<HTMLIFrameElement | null>;
  tracks: readonly Track[];
  initialTrackId?: string | null;
  onTrackChange?: (trackId: string) => void;
};

export type YandexPlayerController = {
  frameSrc: string | null;
  status: PlayerStatus;
  /** null — плеер ещё не ответил; true — READY получен; false — управление недоступно. */
  controlAvailable: boolean | null;
  activeIndex: number;
  activeTrack: Track;
  elapsed: number;
  selectTrack: (index: number) => void;
  /** Выбрать трек без запуска (например, при восстановлении состояния из URL). */
  presetTrack: (index: number) => void;
  togglePlay: () => void;
  skipTrack: (direction: 1 | -1) => void;
};

/**
 * PlayerAdapter: аккуратная обёртка над postMessage-протоколом встроенного
 * плеера Яндекс.Музыки. Ничего не скрывает и не подменяет — iframe остаётся
 * видимым и интерактивным. Если плеер не прислал READY (протокол недоступен
 * или изменился), включается честный fallback: подсказка и ссылка на
 * Яндекс.Музыку, без попыток «угадать» управление.
 */
export function useYandexPlayer({
  iframeRef,
  tracks,
  initialTrackId,
  onTrackChange,
}: UseYandexPlayerOptions): YandexPlayerController {
  const initialIndex = Math.max(
    0,
    tracks.findIndex((track) => track.id === initialTrackId),
  );

  const [frameSrc, setFrameSrc] = useState<string | null>(null);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [controlAvailable, setControlAvailable] = useState<boolean | null>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [elapsed, setElapsed] = useState(0);

  const statusRef = useRef<PlayerStatus>("idle");
  const activeIndexRef = useRef(initialIndex);
  const elapsedRef = useRef(0);
  const readyRef = useRef(false);
  const controlAvailableRef = useRef<boolean | null>(null);
  const pendingRef = useRef<(() => void) | null>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const readyTimerRef = useRef<number | null>(null);
  const onTrackChangeRef = useRef(onTrackChange);
  onTrackChangeRef.current = onTrackChange;

  const updateStatus = useCallback((next: PlayerStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  // iframe получает origin сайта, чтобы принимать команды от нашей страницы.
  useEffect(() => {
    setFrameSrc(buildYandexEmbedSrc(siteConfig.embedUrl, window.location.origin));
  }, []);

  // Если плеер так и не прислал READY — честно помечаем управление недоступным.
  useEffect(() => {
    if (!frameSrc) return;
    readyTimerRef.current = window.setTimeout(() => {
      if (!readyRef.current) {
        controlAvailableRef.current = false;
        setControlAvailable(false);
        if (pendingRef.current) {
          pendingRef.current = null;
          updateStatus("fallback");
        }
      }
    }, READY_TIMEOUT_MS);

    return () => {
      if (readyTimerRef.current) window.clearTimeout(readyTimerRef.current);
      if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
    };
  }, [frameSrc, updateStatus]);

  // Если пользователь сменил трек извне (URL, карточка) до READY —
  // начальный индекс обновляем только через selectTrack, не эффектом.

  const postToPlayer = useCallback((message: Record<string, unknown>): boolean => {
    const target = iframeRef.current?.contentWindow;
    if (!target) return false;
    target.postMessage({ source: "EXTERNAL_PLAYER", ...message }, EMBED_ORIGIN);
    return true;
  }, [iframeRef]);

  const playIndex = useCallback(
    (index: number) => {
      const safeIndex = Math.max(0, Math.min(index, tracks.length - 1));
      activeIndexRef.current = safeIndex;
      setActiveIndex(safeIndex);
      elapsedRef.current = 0;
      setElapsed(0);
      onTrackChangeRef.current?.(tracks[safeIndex].id);
      updateStatus("loading");

      const send = () => {
        postToPlayer({
          type: "PLAY_QUEUE",
          payload: {
            queueId: QUEUE_ID,
            tracks: tracks.map((track) => ({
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
      pendingTimerRef.current = window.setTimeout(
        () => {
          if (!readyRef.current && pendingRef.current) {
            pendingRef.current = null;
            controlAvailableRef.current = false;
            setControlAvailable(false);
            updateStatus("fallback");
          }
        },
        controlAvailableRef.current === false ? 2500 : READY_TIMEOUT_MS,
      );
    },
    [postToPlayer, tracks, updateStatus],
  );

  const presetTrack = useCallback(
    (index: number) => {
      const safeIndex = Math.max(0, Math.min(index, tracks.length - 1));
      if (safeIndex === activeIndexRef.current) return;
      activeIndexRef.current = safeIndex;
      setActiveIndex(safeIndex);
      elapsedRef.current = 0;
      setElapsed(0);
      onTrackChangeRef.current?.(tracks[safeIndex].id);
    },
    [tracks],
  );

  const togglePlay = useCallback(() => {
    const current = statusRef.current;

    if (current === "playing" || current === "loading") {
      postToPlayer({ type: "PAUSE" });
      updateStatus("paused");
      return;
    }

    if (current === "paused" && readyRef.current) {
      postToPlayer({ type: "RESUME" });
      updateStatus("playing");
      return;
    }

    playIndex(activeIndexRef.current);
  }, [playIndex, postToPlayer, updateStatus]);

  const skipTrack = useCallback(
    (direction: 1 | -1) => {
      const current = statusRef.current;
      const hasQueue =
        current === "playing" ||
        current === "paused" ||
        current === "loading";

      if (hasQueue && readyRef.current) {
        postToPlayer({
          type: direction > 0 ? "NEXT_TRACK" : "PREVIOUS_TRACK",
        });
        return;
      }

      // Плеер ещё не запущен — выбираем трек, который заиграет по Play.
      const count = tracks.length;
      const next = (activeIndexRef.current + direction + count) % count;
      activeIndexRef.current = next;
      setActiveIndex(next);
      elapsedRef.current = 0;
      setElapsed(0);
      onTrackChangeRef.current?.(tracks[next].id);
    },
    [postToPlayer, tracks],
  );

  // Слушаем READY / STATE / ERROR от встроенного плеера.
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
              currentTrack?: { trackId?: string | number } | null;
              status?: string;
            };
          }
        | null
        | undefined;

      if (!data || data.source !== "YANDEX_MUSIC") return;

      if (data.type === "READY") {
        readyRef.current = true;
        controlAvailableRef.current = true;
        setControlAvailable(true);
        if (readyTimerRef.current) {
          window.clearTimeout(readyTimerRef.current);
          readyTimerRef.current = null;
        }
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
        // Плеер может прислать ERROR и в фоновом режиме (например, из-за
        // политики автозапуска) — это не всегда отказ протокола управления.
        // Честный fallback показываем только если сорвалась наша команда
        // или ошибка случилась во время воспроизведения.
        const hadPending = Boolean(pendingRef.current);
        pendingRef.current = null;
        if (pendingTimerRef.current) {
          window.clearTimeout(pendingTimerRef.current);
          pendingTimerRef.current = null;
        }
        if (hadPending) {
          controlAvailableRef.current = false;
          setControlAvailable(false);
          updateStatus("fallback");
        } else if (
          statusRef.current === "loading" ||
          statusRef.current === "playing"
        ) {
          updateStatus("error");
        }
        return;
      }

      if (data.type !== "STATE" || !data.payload) return;

      const nextStatus = STATUS_MAP[data.payload.status ?? ""] ?? "idle";
      const trackId = data.payload.currentTrack?.trackId;

      if (trackId !== undefined && trackId !== null) {
        const index = tracks.findIndex((track) => track.trackId === String(trackId));
        if (index >= 0 && index !== activeIndexRef.current) {
          activeIndexRef.current = index;
          setActiveIndex(index);
          elapsedRef.current = 0;
          setElapsed(0);
          onTrackChangeRef.current?.(tracks[index].id);
        }
      }

      updateStatus(nextStatus);

      if (nextStatus === "ended") {
        const duration = durationToSeconds(tracks[activeIndexRef.current].duration);
        elapsedRef.current = duration;
        setElapsed(duration);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [iframeRef, tracks, updateStatus]);

  // Пока трек играет — плавно ведём прогресс по локальному таймеру.
  useEffect(() => {
    if (status !== "playing") return;

    let last = performance.now();
    const duration = durationToSeconds(tracks[activeIndex].duration);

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
  }, [status, activeIndex, tracks]);

  return {
    frameSrc,
    status,
    controlAvailable,
    activeIndex,
    activeTrack: tracks[activeIndex],
    elapsed,
    selectTrack: playIndex,
    presetTrack,
    togglePlay,
    skipTrack,
  };
}
