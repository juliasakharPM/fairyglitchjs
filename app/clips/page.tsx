import type { Metadata } from "next";
import { Clapperboard, Play, Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { pageMetadata } from "@/lib/seo";
import { clipSlots } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Клипы",
  description:
    "Клипы FAIRYGLITCH.JS — вертикальные видео из мира без названия, собранные из света, глитча и красного акцента. Премьеры скоро.",
  path: "/clips",
});

export default function ClipsPage() {
  return (
    <main id="main" className="relative overflow-x-clip pb-24 sm:pb-32">
      <PageHeader
        eyebrow="Клипы / 02"
        title="Клипы"
        description="Короткие видео из мира без названия: вертикальные истории, собранные из света, глитча и красного акцента. Слоты уже готовы — премьеры появятся здесь позже."
        meta={
          <p className="flex shrink-0 items-center gap-2 self-start font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
            <Clapperboard className="size-3.5 text-accent" aria-hidden />
            Скоро премьера
          </p>
        }
      />

      <section className="relative py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {clipSlots.map((clip, index) => (
              <Reveal key={clip.id} delay={0.05 * index}>
                <div
                  role="img"
                  aria-label={`Заглушка клипа: ${clip.title} — видео скоро появится`}
                  className="group relative aspect-[9/16] overflow-hidden rounded-[1.6rem] border border-dashed border-white/12 bg-surface"
                >
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(80%_55%_at_50%_36%,rgb(201_216_255/0.07),transparent_72%)]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-3 rounded-[1.15rem] border border-white/[0.04]"
                  />

                  <span
                    aria-hidden
                    className="absolute left-4 top-4 font-mono text-[9px] uppercase tracking-[0.24em] text-muted/60 sm:left-5 sm:top-5"
                  >
                    {clip.id}
                  </span>
                  <span
                    aria-hidden
                    className="absolute right-4 top-4 rounded-full border border-white/10 bg-bg/40 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-muted/70 backdrop-blur sm:right-5 sm:top-5"
                  >
                    Скоро
                  </span>

                  <span
                    aria-hidden
                    className="absolute inset-0 flex items-center justify-center pb-8"
                  >
                    <span className="grid size-12 place-items-center rounded-full border border-white/12 bg-white/[0.03] text-muted/70 transition-colors duration-500 group-hover:border-halo/35 group-hover:text-halo sm:size-14">
                      <Play className="ml-0.5 size-4 sm:size-5" strokeWidth={1.6} />
                    </span>
                  </span>

                  <span
                    aria-hidden
                    className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5"
                  >
                    <span className="block font-display text-sm font-semibold text-text/85 sm:text-base">
                      {clip.title}
                    </span>
                    <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-muted/60">
                      <span className="hidden sm:inline">{clip.note} · </span>
                      {clip.meta}
                    </span>
                  </span>
                </div>
              </Reveal>
            ))}
          </div>

          <p className="mt-6 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-muted/70">
            <Plus className="size-3 text-halo/70" aria-hidden />
            Раздел наполняется — следите за сигналами
          </p>
        </div>
      </section>
    </main>
  );
}
