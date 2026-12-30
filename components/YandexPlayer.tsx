"use client";

import {
  ArrowUpRight,
  Info,
  ListMusic,
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";
import type { RefObject } from "react";
import SimulatedVisualizer from "./SimulatedVisualizer";
import type {
  PlayerStatus,
  YandexPlayerController,
} from "./PlayerAdapter";
import { playlist } from "@/lib/site";

const STATUS_LABELS: Record<PlayerStatus, string> = {
  idle: `Плейлист · ${playlist.trackCount} треков · ${playlist.totalDuration}`,
  loading: "Загрузка…",
  playing: "Сейчас играет",
  paused: "Пауза",
  ended: "Трек завершён",
  error: "Плеер недоступен",
  fallback: "Управление с сайта недоступно",
};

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

type YandexPlayerProps = {
  iframeRef: RefObject<HTMLIFrameElement | null>;
  controller: YandexPlayerController;
  /** Палитра сцены — для симуляции визуализатора. */
  palette?: string[];
};

/**
 * Видимый интерактивный плеер Яндекс.Музыки.
 *
 * iframe НЕ перекрывается оверлеями и остаётся полностью рабочим сам по себе.
 * Наши кнопки — необязательное дополнение через PlayerAdapter; если протокол
 * управления недоступен, показывается честная подсказка и ссылка на трек.
 */
export default function YandexPlayer({
  iframeRef,
  controller,
  palette,
}: YandexPlayerProps) {
  const {
    frameSrc,
    status,
    activeIndex,
    activeTrack,
    elapsed,
    togglePlay,
    skipTrack,
  } = controller;

  const durationSec = durationToSeconds(activeTrack.duration);
  const isPlaying = status === "playing";
  const isLoading = status === "loading";
  const progress =
    durationSec > 0 ? Math.min(100, (elapsed / durationSec) * 100) : 0;
  const showFallback = status === "fallback" || status === "error";

  return (
    <div className="glass-card halo-glow relative z-30 min-w-0 overflow-hidden rounded-[2rem]">
      {/* Верхняя строка: статус, текущий трек и честная ссылка на первоисточник */}
      <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-halo">
            <span
              aria-hidden
              className={`size-1.5 shrink-0 rounded-full transition-colors ${
                isPlaying
                  ? "bg-accent shadow-[0_0_10px_2px_rgba(225,29,72,0.85)]"
                  : status === "error" || status === "fallback"
                    ? "bg-accent/60"
                    : "bg-halo/50"
              }`}
            />
            <span className="truncate">{STATUS_LABELS[status]}</span>
          </p>
          <p className="mt-1.5 truncate font-display text-base font-semibold sm:text-xl">
            {activeTrack.title}
          </p>
        </div>

        <a
          href={activeTrack.yandexUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-halo transition-colors hover:border-halo/40 hover:text-text"
        >
          Открыть в Яндекс.Музыке
          <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      </div>

      {/* Симуляция визуального отклика — подписана честно, не является анализом звука */}
      <div className="flex items-center gap-3 border-y border-white/8 px-4 py-2.5 sm:px-5">
        <div className="h-6 w-24 shrink-0 sm:w-36">
          <SimulatedVisualizer
            seed={activeTrack.seed}
            bpm={activeTrack.bpm}
            palette={palette ?? activeTrack.palette}
            playing={isPlaying}
          />
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
          visual response · симуляция по seed и темпу
        </span>
      </div>

      {/* Панель управления (не перекрывает iframe — расположена над ним) */}
      <div className="flex items-center gap-1.5 px-3 py-3 sm:gap-2.5 sm:px-5">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying || isLoading ? "Пауза" : "Воспроизвести плейлист"}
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
            <span>
              {String(activeIndex + 1).padStart(2, "0")} / {playlist.trackCount} ·{" "}
              {activeTrack.duration}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Прогресс трека (симуляция по таймеру)"
            aria-valuemin={0}
            aria-valuemax={Math.round(durationSec)}
            aria-valuenow={Math.min(Math.round(elapsed), Math.round(durationSec))}
            className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/12"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-halo/70 via-halo to-accent transition-[width] duration-300 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <span
          className="hidden shrink-0 items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted sm:inline-flex"
          title="Плеер Яндекс.Музыки остаётся интерактивным"
        >
          <ListMusic className="size-3.5 text-halo" aria-hidden />
          iframe ниже
        </span>
      </div>

      {showFallback ? (
        <div
          role="status"
          className="mx-3 mb-3 flex items-start gap-2.5 rounded-2xl border border-halo/25 bg-halo/[0.06] px-4 py-3 text-xs leading-relaxed text-text/90 sm:mx-5 sm:mb-4 sm:text-[13px]"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-halo" aria-hidden />
          <p>
            Кнопки на сайте не смогли передать команду встроенному плееру.
            Окно Яндекс.Музыки ниже работает напрямую — выберите трек в нём или{" "}
            <a
              href={activeTrack.yandexUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-halo underline decoration-halo/40 underline-offset-4 transition-colors hover:text-text"
            >
              откройте «{activeTrack.title}» в Яндекс.Музыке
            </a>
            .
          </p>
        </div>
      ) : null}

      {/* Видимый интерактивный iframe без блокирующих оверлеев */}
      <div
        className="relative w-full overflow-hidden border-t border-white/8 bg-surface"
        style={{ height: "clamp(250px, 34vh, 340px)" }}
      >
        {frameSrc ? (
          <iframe
            ref={iframeRef}
            src={frameSrc}
            title={`Плеер Яндекс.Музыки — плейлист ${playlist.title}`}
            loading="lazy"
            allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
            Загрузка плеера…
          </div>
        )}
      </div>

      <p className="flex items-start gap-2 border-t border-white/8 px-4 py-3 text-xs leading-relaxed text-muted sm:px-5 sm:text-[13px]">
        <Info className="mt-0.5 size-3.5 shrink-0 text-halo" aria-hidden />
        Плеер Яндекс.Музыки встроен как есть и остаётся интерактивным. Столбики
        и пульс фона — симуляция визуального отклика, а не анализ звука: плеер
        не передаёт аудиопоток странице.
      </p>
    </div>
  );
}
