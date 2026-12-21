"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { normalizePathname, sitePages } from "@/lib/site";

const MOBILE_PANEL_ID = "mobile-nav-panel";

const logoClassName =
  "font-mono text-[10px] uppercase tracking-[0.28em] text-text/90 transition-colors hover:text-halo sm:text-[11px] sm:tracking-[0.34em]";

export default function SiteNav() {
  const pathname = usePathname();
  const currentPath = normalizePathname(pathname);
  const isHome = currentPath === "/";
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // При переходе на другую страницу мобильное меню закрывается.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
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
    <header
      ref={headerRef}
      id="top"
      className={`inset-x-0 top-0 z-40 ${
        isHome
          ? "absolute"
          : "sticky border-b border-white/8 bg-bg/80 backdrop-blur-xl"
      }`}
    >
      <div
        className={`mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 ${
          isHome ? "py-5 sm:py-6" : "py-4"
        }`}
      >
        {isHome ? (
          <a
            href="#top"
            className={logoClassName}
            aria-label="FAIRYGLITCH.JS — в начало страницы"
          >
            FAIRYGLITCH<span className="text-halo">.JS</span>
          </a>
        ) : (
          <Link
            href="/"
            className={logoClassName}
            aria-label="FAIRYGLITCH.JS — на главную"
          >
            FAIRYGLITCH<span className="text-halo">.JS</span>
          </Link>
        )}

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted lg:flex"
        >
          {sitePages.map((page) => {
            const active = currentPath === page.href;
            return (
              <Link
                key={page.href}
                href={page.href}
                aria-current={active ? "page" : undefined}
                className={`transition-colors hover:text-text ${
                  active ? "text-halo" : ""
                }`}
              >
                {page.label}
              </Link>
            );
          })}
        </nav>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          aria-expanded={open}
          aria-controls={MOBILE_PANEL_ID}
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          className={`grid size-10 place-items-center rounded-full border transition-colors lg:hidden ${
            open
              ? "border-halo/45 bg-halo/10 text-halo"
              : "border-white/12 bg-bg/55 text-text backdrop-blur-md hover:border-halo/40 hover:text-halo"
          }`}
        >
          {open ? (
            <X className="size-4" aria-hidden />
          ) : (
            <Menu className="size-4" aria-hidden />
          )}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-nav"
            id={MOBILE_PANEL_ID}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-5 top-[calc(100%+0.5rem)] z-50 max-h-[calc(100svh-6rem)] w-[min(21rem,calc(100vw-2.5rem))] origin-top-right overflow-y-auto rounded-2xl border border-white/12 bg-[#0b0c12] p-2 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.95)] [scrollbar-width:thin] sm:right-8 lg:hidden"
          >
            <nav aria-label="Разделы сайта">
              <p className="px-3 pb-2 pt-2.5 font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
                Разделы
              </p>
              <ul className="grid gap-0.5">
                {sitePages.map((page) => {
                  const active = currentPath === page.href;
                  return (
                    <li key={page.href}>
                      <Link
                        href={page.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                          active
                            ? "bg-white/[0.06] text-halo"
                            : "text-text hover:bg-white/[0.05]"
                        }`}
                      >
                        <span className="w-5 shrink-0 font-mono text-[9px] tabular-nums text-muted/70">
                          {page.index}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">
                            {page.label}
                          </span>
                          <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                            {page.description}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="size-3.5 shrink-0 text-muted/60"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
