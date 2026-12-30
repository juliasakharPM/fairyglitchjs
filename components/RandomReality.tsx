"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Dices,
  Link2,
  Play,
  Quote,
  Shuffle,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { realityFragments } from "@/content/fragments";
import { tracks, tracksById, type Track } from "@/content/tracks";
import {
  buildRealityQuery,
  createRandomSeed,
  paletteForSeed,
  parseRealityQuery,
  pickWith,
  seededRandom,
} from "@/lib/reality";
import { withBasePath } from "@/lib/site";
import GenerativeBackground from "./GenerativeBackground";

const DEFAULT_SEED = "fairyglitch";

function fragmentForSeed(seed: string): string {
  return pickWith(realityFragments, seededRandom(`fragment:${seed}`));
}

function trackForSeed(seed: string): Track {
  return pickWith(tracks, seededRandom(`reality:${seed}`));
}

export default function RandomReality() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [trackId, setTrackId] = useState<string>(tracks[0].id);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const track = tracksById[trackId] ?? tracks[0];
  const fragment = useMemo(() => fragmentForSeed(seed), [seed]);
  const palette = useMemo(() => paletteForSeed(seed), [seed]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const syncUrl = useCallback((nextSeed: string, nextTrackId: string) => {
    const query = buildRealityQuery({ seed: nextSeed, trackId: nextTrackId });
    window.history.replaceState(null, "", `${window.location.pathname}${query}`);
  }, []);

  // Восстановление состояния из URL: ?seed=...&track=...
  useEffect(() => {
    const query = parseRealityQuery(window.location.search);
    if (!query.seed && !query.trackId) return;

    const nextSeed = query.seed ?? createRandomSeed();
    const requested = query.trackId ? tracksById[query.trackId] : undefined;
    const nextTrack = requested ?? trackForSeed(nextSeed);
    setSeed(nextSeed);
    setTrackId(nextTrack.id);
    setOpen(true);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${buildRealityQuery({
        seed: nextSeed,
        trackId: nextTrack.id,
      })}`,
    );
  }, []);

  const roll = useCallback(() => {
    const nextSeed = createRandomSeed();
    const nextTrack = trackForSeed(nextSeed);
    setSeed(nextSeed);
    setTrackId(nextTrack.id);
    setCopied(false);
    syncUrl(nextSeed, nextTrack.id);
  }, [syncUrl]);

  const openReality = useCallback(() => {
    // Возвращаем фокус на кнопку-триггер после закрытия модалки.
    restoreFocusRef.current = triggerRef.current;
    roll();
    setOpen(true);
  }, [roll]);

  const closeReality = useCallback(() => {
    setOpen(false);
    setCopied(false);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
    const target = restoreFocusRef.current ?? triggerRef.current;
    window.setTimeout(() => target?.focus(), 0);
  }, []);

  const copyLink = useCallback(async () => {
    const query = buildRealityQuery({ seed, trackId: track.id });
    const url = `${window.location.origin}${window.location.pathname}${query}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Буфер обмена недоступен — показываем ссылку в адресной строке:
      // она уже обновлена через history.replaceState.
      window.history.replaceState(null, "", `${window.location.pathname}${query}`);
    }
  }, [seed, track.id]);

  // Доступность модалки: Escape, focus trap, блокировка прокрутки.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeReality();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, closeReality]);

  const playerHref = `${withBasePath("/music/")}${buildRealityQuery({
    seed,
    trackId: track.id,
  })}`;

  return (
    <>
      <section
        id="reality"
        aria-labelledby="reality-title"
        className="relative py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="glass-card relative isolate overflow-hidden rounded-[2rem] p-6 sm:p-9">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-55">
              <GenerativeBackground seed="reality-portal" density="compact" palette={palette} />
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-bg/85 via-bg/55 to-bg/25"
            />

            <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="min-w-0 lg:col-span-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                  Компилятор реальности
                </p>
                <h2
                  id="reality-title"
                  className="mt-4 font-display text-3xl font-semibold leading-[1.05] sm:text-4xl"
                >
                  Случайная <span className="text-halo">реальность</span>
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                  Случайный трек, фрагмент текста и новый seed. Ссылку можно
                  сохранить или отправить — при открытии восстановятся тот же
                  трек, фрагмент и рисунок фона.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                <button
                  ref={triggerRef}
                  type="button"
                  onClick={openReality}
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-accent px-7 py-4 text-sm font-semibold text-white shadow-[0_14px_48px_-14px_rgb(225_29_72/0.9)] transition-all hover:bg-accent/90 focus-visible:scale-[1.02] sm:text-base"
                >
                  <Dices className="size-4" aria-hidden />
                  Собрать реальность
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {open ? (
                <motion.div
                  key="reality-modal"
                  className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto p-4 py-8 sm:items-center sm:p-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    aria-label="Закрыть случайную реальность"
                    onClick={closeReality}
                    className="fixed inset-0 cursor-default bg-bg/80 backdrop-blur-md"
                    tabIndex={-1}
                  />

                  <motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="reality-modal-title"
                    initial={{ opacity: 0, y: 18, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-card relative z-10 w-full max-w-3xl overflow-hidden rounded-[2rem] border-white/12 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)]"
                  >
                    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
                      <GenerativeBackground
                        seed={seed}
                        palette={palette}
                        mood={track.mood}
                        bpm={track.bpm}
                        density="compact"
                      />
                    </div>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-bg/55 via-bg/65 to-bg/90"
                    />

                    <div className="relative p-5 sm:p-8">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-halo">
                            Случайная реальность
                          </p>
                          <h2
                            id="reality-modal-title"
                            className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-3xl"
                          >
                            {track.title}
                          </h2>
                          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                            {track.releaseId === "red-hood"
                              ? "EP «Красный капюшон»"
                              : "Плейлист FAIRYGLITCH.JS"}{" "}
                            · {track.duration}
                          </p>
                        </div>
                        <button
                          ref={closeRef}
                          type="button"
                          onClick={closeReality}
                          aria-label="Закрыть"
                          className="grid size-10 shrink-0 place-items-center rounded-full border border-white/12 bg-bg/50 text-muted transition-colors hover:border-halo/40 hover:text-text"
                        >
                          <X className="size-4" aria-hidden />
                        </button>
                      </div>

                      <figure className="mt-6 rounded-2xl border border-white/10 bg-bg/45 p-4 sm:p-5">
                        <Quote className="size-5 text-accent" aria-hidden />
                        <blockquote className="mt-2.5 text-pretty text-sm leading-relaxed text-text/95 sm:text-base">
                          {fragment}
                        </blockquote>
                        <figcaption className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                          Из текста релиза «Красный капюшон»
                        </figcaption>
                      </figure>

                      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-white/10 bg-bg/40 px-4 py-3">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                            Seed
                          </dt>
                          <dd className="mt-1 break-all font-mono text-sm font-semibold text-halo">
                            {seed}
                          </dd>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-bg/40 px-4 py-3">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                            Палитра сцены
                          </dt>
                          <dd className="mt-2 flex items-center gap-2" aria-hidden>
                            {palette.map((color, index) => (
                              <span
                                key={`${color}-${index}`}
                                className="size-5 rounded-full border border-white/20"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                        <button
                          type="button"
                          onClick={roll}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_48px_-14px_rgb(225_29_72/0.9)] transition-colors hover:bg-accent/90"
                        >
                          <Shuffle className="size-4" aria-hidden />
                          Другая реальность
                        </button>
                        <a
                          href={playerHref}
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-halo/35 bg-halo/[0.08] px-5 py-3 text-sm font-medium text-halo transition-colors hover:border-halo/60 hover:text-text"
                        >
                          <Play className="size-4" aria-hidden />
                          Слушать в плеере
                        </a>
                        <a
                          href={track.yandexUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/12 px-5 py-3 text-sm font-medium text-text transition-colors hover:border-halo/40 hover:text-halo"
                        >
                          Яндекс.Музыка
                          <ArrowUpRight className="size-4" aria-hidden />
                        </a>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={copyLink}
                          className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-halo/40 hover:text-halo"
                        >
                          {copied ? (
                            <Check className="size-3.5 text-halo" aria-hidden />
                          ) : (
                            <Link2 className="size-3.5" aria-hidden />
                          )}
                          {copied ? "Ссылка скопирована" : "Скопировать ссылку"}
                        </button>
                        <p aria-live="polite" className="text-xs text-muted">
                          Ссылка с seed и треком уже в адресной строке.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
