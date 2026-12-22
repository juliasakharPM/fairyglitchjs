import { ListMusic } from "lucide-react";
import { playlist } from "@/lib/site";

/**
 * «Трек-лист» на странице музыки: все композиции плейлиста с номерами
 * и длительностью. Запуск воспроизведения — в плеере выше.
 */
export default function TrackList() {
  return (
    <div className="glass-card halo-glow flex h-full flex-col rounded-[2rem] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
            Плейлист
          </p>
          <h2
            id="tracklist-title"
            className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-3xl"
          >
            Трек-лист
          </h2>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-halo">
          <ListMusic className="size-5" aria-hidden />
        </span>
      </div>

      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
        {playlist.title} · {playlist.trackCount} треков · {playlist.totalDuration}
      </p>

      <ol className="mt-4 grid flex-1 content-start gap-0.5">
        {playlist.tracks.map((track) => (
          <li
            key={track.number}
            className="group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-white/[0.05]"
          >
            <span className="w-6 shrink-0 font-mono text-[10px] tabular-nums text-muted">
              {String(track.number).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-text/90 transition-colors group-hover:text-halo">
              {track.title}
            </span>
            <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted">
              {track.duration}
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-4 border-t border-white/8 pt-3 text-xs leading-relaxed text-muted">
        Запустить плейлист целиком можно в плеере выше — кнопка play.
      </p>
    </div>
  );
}
