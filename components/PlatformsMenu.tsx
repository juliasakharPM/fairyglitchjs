"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { buildUtmLink, musicPlatforms } from "@/lib/site";

/**
 * Выпадающее меню «Где слушать» на странице музыки: все площадки, где можно
 * слушать FAIRYGLITCH.JS, отсортированы по популярности (сначала Россия,
 * затем мировые сервисы), плюс плейлист со всеми треками.
 */
export default function PlatformsMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur transition-colors ${
          open
            ? "border-halo/45 bg-halo/10 text-halo"
            : "border-white/14 bg-bg/50 text-text hover:border-halo/45 hover:text-halo"
        }`}
      >
        <span
          aria-hidden
          className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_2px_rgb(225_29_72/0.55)]"
        />
        Где слушать
        <ChevronDown
          className={`size-3.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="platforms-menu"
            id={menuId}
            role="menu"
            aria-label="Где слушать FAIRYGLITCH.JS"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 top-[calc(100%+0.6rem)] z-50 max-h-[min(38rem,70svh)] w-[min(19rem,calc(100vw-2.5rem))] origin-top-left overflow-y-auto rounded-2xl border border-white/12 bg-[#0b0c12] p-2 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.95)] [scrollbar-width:thin] lg:left-auto lg:right-0 lg:origin-top-right"
          >
            <p className="px-3 pb-2 pt-2.5 font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
              Где слушать · по популярности
            </p>
            <ul className="grid gap-0.5">
              {musicPlatforms.map((platform, index) => (
                <li key={platform.id} role="none">
                  <a
                    role="menuitem"
                    href={buildUtmLink(platform.href, "platforms", platform.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="group/item flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06]"
                  >
                    <span className="w-5 shrink-0 font-mono text-[9px] tabular-nums text-muted/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium normal-case tracking-normal text-text group-hover/item:text-halo">
                        {platform.label}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                        {platform.kind}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0 text-muted/60 transition-colors group-hover/item:text-halo"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
