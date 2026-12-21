"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ArtImage from "./ArtImage";

export type GalleryItem = {
  id: string;
  src: string | null;
  alt: string;
  caption: string;
  meta: string;
  tile: string;
};

type AvailableItem = GalleryItem & { src: string };

export default function Gallery({ items }: { items: GalleryItem[] }) {
  const available = items.filter((item): item is AvailableItem =>
    Boolean(item.src),
  );

  const [active, setActive] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const isOpen = active !== null && available.length > 0;
  const current = active !== null ? available[active] : null;

  const open = (id: string) => {
    const index = available.findIndex((item) => item.id === id);
    if (index < 0) return;
    triggerRef.current = document.activeElement as HTMLElement | null;
    setActive(index);
  };

  const showPrevious = () =>
    setActive((previous) =>
      previous === null
        ? 0
        : (previous - 1 + available.length) % available.length,
    );

  const showNext = () =>
    setActive((previous) =>
      previous === null ? 0 : (previous + 1) % available.length,
    );

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActive(null);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActive((previous) =>
          previous === null
            ? 0
            : (previous - 1 + available.length) % available.length,
        );
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActive((previous) =>
          previous === null ? 0 : (previous + 1) % available.length,
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isOpen, available.length]);

  return (
    <>
      <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[200px] sm:gap-4 md:grid-cols-4 lg:auto-rows-[215px]">
        {items.map((item) =>
          item.src ? (
            <button
              key={item.id}
              type="button"
              onClick={() => open(item.id)}
              aria-label={`Открыть изображение: ${item.alt}`}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-surface text-left transition-colors hover:border-halo/30 focus-visible:border-halo/50 ${item.tile}`}
            >
              <ArtImage
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 767px) 96vw, (max-width: 1023px) 50vw, 33vw"
                className="absolute inset-0"
                imageClassName="transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06]"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/10 to-bg/20 opacity-90 transition-opacity duration-500 group-hover:opacity-75"
              />
              <span className="absolute left-4 top-4 font-mono text-[9px] uppercase tracking-[0.24em] text-text/60">
                {item.id}
              </span>
              <span className="absolute right-4 top-4 grid size-8 place-items-center rounded-full border border-white/15 bg-bg/40 text-text/70 opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100">
                <Maximize2 className="size-3.5" aria-hidden />
              </span>
              <span className="absolute inset-x-4 bottom-4">
                <span className="block font-display text-sm font-semibold text-text sm:text-base">
                  {item.caption}
                </span>
                <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  {item.meta}
                </span>
              </span>
            </button>
          ) : (
            <div
              key={item.id}
              role="img"
              aria-label={`Заглушка галереи: ${item.alt} — изображение скоро появится`}
              className={`relative overflow-hidden rounded-2xl border border-dashed border-white/12 bg-surface ${item.tile}`}
            >
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(75%_60%_at_50%_35%,rgb(201_216_255/0.06),transparent_70%)]"
              />
              <div
                aria-hidden
                className="absolute inset-3 rounded-[0.9rem] border border-white/[0.04] sm:inset-4"
              />

              <span
                aria-hidden
                className="absolute left-5 top-5 font-mono text-[9px] uppercase tracking-[0.24em] text-muted/60"
              >
                {item.id}
              </span>

              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-center pb-6 sm:pb-8"
              >
                <span className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.02] text-muted/60 sm:size-11">
                  <Plus className="size-4" strokeWidth={1.5} />
                </span>
              </span>

              <span
                aria-hidden
                className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5"
              >
                <span className="block font-display text-sm font-semibold text-text/80 sm:text-base">
                  {item.caption}
                </span>
                <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-muted/60">
                  {item.meta}
                </span>
              </span>
            </div>
          ),
        )}
      </div>

      <AnimatePresence>
        {isOpen && current ? (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95]"
          >
            <div
              aria-hidden
              onClick={() => setActive(null)}
              className="absolute inset-0 bg-bg/95 backdrop-blur-xl"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={current.alt}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col px-4 pb-4 pt-4 sm:px-8 sm:pb-6 sm:pt-6"
            >
              <div className="mb-3 flex items-center justify-between gap-4 sm:mb-4">
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-halo">
                    Галерея · {String((active ?? 0) + 1).padStart(2, "0")} /{" "}
                    {String(available.length).padStart(2, "0")}
                  </p>
                  <p className="mt-1 truncate font-display text-sm font-semibold text-text sm:text-base">
                    {current.caption}
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label="Закрыть просмотр"
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-white/12 bg-bg/50 text-muted backdrop-blur transition-colors hover:border-white/25 hover:text-text"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              <div className="relative flex-1 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                <ArtImage
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  fill
                  fit="contain"
                  sizes="100vw"
                  className="absolute inset-0"
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-4 sm:mt-4">
                <p className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-muted sm:block">
                  {current.meta}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label="Предыдущее изображение"
                    className="grid size-10 place-items-center rounded-full border border-white/12 text-muted transition-colors hover:border-white/25 hover:text-text"
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Следующее изображение"
                    className="grid size-10 place-items-center rounded-full border border-white/12 text-muted transition-colors hover:border-white/25 hover:text-text"
                  >
                    <ChevronRight className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
