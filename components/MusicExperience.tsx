"use client";

import {
  ArrowUpRight,
  Dices,
  Loader2,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { tracks } from "@/content/tracks";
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
import SeedGlyph from "./SeedGlyph";
import YandexPlayer from "./YandexPlayer";
import { useYandexPlayer, type PlayerStatus } from "./PlayerAdapter";

function isBusy(status: PlayerStatus): boolean {
  return status === "playing" || status === "paused" || status === "loading";
}

export default function MusicExperience() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [urlSeed, setUrlSeed] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);

  const player = useYandexPlayer({ iframeRef, tracks });
  const { presetTrack, activeTrack, activeIndex, status } = player;

  // Восстановление состояния из URL: /music/?seed=...&track=...
  useEffect(() => {
    const query = parseRealityQuery(window.location.search);
    if (query.seed) setUrlSeed(query.seed);
    if (query.trackId) {
      const index = tracks.findIndex((track) => track.id === query.trackId);
      if (index >= 0) presetTrack(index);
    }
    setRestored(true);
  }, [presetTrack]);

  // Держим URL в актуальном состоянии (shareable-ссылка на реальность).
  useEffect(() => {
    if (!restored) return;
    const query = buildRealityQuery({
      seed: urlSeed,
      trackId: activeTrack.id,
    });
    const next = `${window.location.pathname}${query}${window.location.hash}`;
    window.history.replaceState(null, "", next);
  }, [activeTrack.id, urlSeed, restored]);

  const handleSelectTrack = useCallback(
    (index: number) => {
      const isCurrent = index === activeIndex;
      if (isCurrent && (status === "playing" || status === "paused" || status === "loading")) {
        player.togglePlay();
        return;
      }
      setUrlSeed(null);
      player.selectTrack(index);
    },
    [activeIndex, player, status],
  );

  const handleRandomReality = useCallback(() => {
    const seed = createRandomSeed();
    const track = pickWith(tracks, seededRandom(`reality:${seed}`));
    const query = buildRealityQuery({ seed, trackId: track.id });
    window.location.assign(`${withBasePath("/")}${query}`);
  }, []);

  const sceneSeed = urlSeed ?? activeTrack.seed;
  const scenePalette = urlSeed ? paletteForSeed(urlSeed) : activeTrack.palette;
  const sceneBpm = urlSeed ? null : activeTrack.bpm;
  const sceneMood = urlSeed ? null : activeTrack.mood;
  const isPlaying = status === "playing";

  return (
    <>
      {/* ПЛЕЕР + ГЕНЕРАТИВНАЯ СЦЕНА ОТ SEED */}
      <section id="player" className="relative isolate overflow-hidden py-10 sm:py-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-80"
        >
          <GenerativeBackground
            seed={sceneSeed}
            palette={scenePalette}
            mood={sceneMood}
            bpm={sceneBpm}
            active={isPlaying}
          />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-bg/70 via-bg/35 to-bg"
        />

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="min-w-0 lg:col-span-8">
              <YandexPlayer
                iframeRef={iframeRef}
                controller={player}
                palette={scenePalette}
              />
            </div>

            {/* Панель «сцены»: seed, палитра, описание и переход к случайной реальности */}
            <aside
              aria-label="Текущая сцена реальности"
              className="glass-card flex min-w-0 flex-col rounded-[2rem] p-5 sm:p-6 lg:col-span-4"
            >
              <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-halo">
                <Sparkles className="size-3.5 text-accent" aria-hidden />
                Сцена · seed
              </p>
              <p
                className="mt-3 break-all font-mono text-lg font-semibold text-text"
                data-testid="scene-seed"
              >
                {sceneSeed}
              </p>
              <div className="mt-3 flex items-center gap-2" aria-hidden>
                {scenePalette.map((color, index) => (
                  <span
                    key={`${color}-${index}`}
                    className="size-5 rounded-full border border-white/20"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {urlSeed
                  ? "Сцена собрана из seed в ссылке. Выберите трек в созвездии, чтобы переключить сцену на его seed."
                  : "Сцена собрана из seed текущего трека. Пульс — симуляция по темпу, а не анализ звука."}
              </p>

              <div className="mt-5 border-t border-white/8 pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
                  Трек · {String(activeTrack.number).padStart(2, "0")} / {tracks.length}
                </p>
                <h2 className="mt-1.5 font-display text-xl font-semibold leading-tight">
                  {activeTrack.title}
                </h2>
                {activeTrack.description ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {activeTrack.description}
                  </p>
                ) : (
                  // TODO: content — добавить подтверждённое описание трека.
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Описание трека появится позже.
                  </p>
                )}
                <a
                  href={activeTrack.yandexUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-halo transition-colors hover:text-text"
                >
                  Открыть трек в Яндекс.Музыке
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </a>
              </div>

              <div className="mt-auto pt-6">
                <button
                  type="button"
                  onClick={handleRandomReality}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-halo/30 bg-halo/[0.06] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-halo transition-colors hover:border-halo/55 hover:bg-halo/[0.12] hover:text-text"
                >
                  <Dices className="size-4" aria-hidden />
                  Случайная реальность
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* СОЗВЕЗДИЕ ТРЕКОВ */}
      <section
        id="constellation"
        aria-labelledby="constellation-title"
        className="relative py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
              Созвездие / 02
            </p>
            <h2
              id="constellation-title"
              className="mt-4 font-display text-3xl font-semibold sm:text-4xl lg:text-5xl"
            >
              Созвездие <span className="text-muted">треков</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              У каждого трека свой seed и своя сцена. Нажмите «Включить» — плеер
              переключится на трек, а фон изменит рисунок и палитру.
            </p>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {tracks.map((track, index) => {
              const isCurrent = index === activeIndex;
              const isCurrentPlaying = isCurrent && isPlaying;
              const isCurrentLoading = isCurrent && status === "loading";
              const isReleasedOnRedHood = track.releaseId === "red-hood";

              return (
                <li key={track.id} className="min-w-0">
                  <article
                    className={`glass-card flex h-full flex-col overflow-hidden rounded-[1.75rem] transition-colors ${
                      isCurrent ? "border-halo/40" : "hover:border-halo/25"
                    }`}
                  >
                    <div className="relative aspect-[5/3] w-full overflow-hidden">
                      <SeedGlyph seed={track.seed} palette={track.palette} />
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent"
                      />
                      <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-bg/55 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-halo backdrop-blur">
                        seed · {track.seed}
                      </span>
                      <span className="absolute bottom-3 right-4 font-mono text-[10px] tabular-nums tracking-[0.14em] text-text/85">
                        {String(track.number).padStart(2, "0")} / {track.duration}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <h3 className="font-display text-lg font-semibold leading-tight sm:text-xl">
                        {track.title}
                      </h3>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                        {isReleasedOnRedHood
                          ? "EP «Красный капюшон»"
                          : "Плейлист FAIRYGLITCH.JS"}
                      </p>
                      {track.description ? (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                          {track.description}
                        </p>
                      ) : (
                        // TODO: content — добавить подтверждённое описание трека.
                        <p className="mt-3 text-sm leading-relaxed text-muted">
                          Описание трека появится позже.
                        </p>
                      )}

                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => handleSelectTrack(index)}
                          aria-label={
                            isCurrentPlaying
                              ? `Пауза: ${track.title}`
                              : `Включить трек: ${track.title}`
                          }
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors ${
                            isCurrent
                              ? "bg-accent text-white hover:bg-accent/90"
                              : "border border-white/12 bg-white/[0.03] text-text hover:border-halo/40 hover:text-halo"
                          }`}
                        >
                          {isCurrentLoading ? (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden />
                          ) : isCurrentPlaying ? (
                            <Pause className="size-3.5" aria-hidden />
                          ) : (
                            <Play className="size-3.5" aria-hidden />
                          )}
                          {isCurrentLoading
                            ? "Загрузка…"
                            : isCurrentPlaying
                              ? "Пауза"
                              : "Включить"}
                        </button>
                        <a
                          href={track.yandexUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-halo/35 hover:text-halo"
                        >
                          Яндекс.Музыка
                          <ArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
