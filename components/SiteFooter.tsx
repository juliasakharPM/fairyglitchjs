import Link from "next/link";
import { buildUtmLink, siteConfig, sitePages, socials } from "@/lib/site";
import GlitchText from "./GlitchText";

const footerSocials = [
  { key: "vk", label: socials.vk.label, href: socials.vk.href },
  { key: "telegram", label: socials.telegram.label, href: socials.telegram.href },
  { key: "instagram", label: socials.instagram.label, href: socials.instagram.href },
];

export default function SiteFooter() {
  return (
    <footer className="relative border-t border-white/8 bg-bg/60 py-10 sm:py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
        <div className="max-w-sm">
          <Link
            href="/"
            aria-label="FAIRYGLITCH.JS — на главную"
            className="inline-flex"
          >
            <GlitchText
              text="FAIRYGLITCH.JS"
              className="-mr-[0.35em] font-display text-base font-semibold tracking-[0.35em] sm:text-lg"
            />
          </Link>
          {/* TODO: content — заменить на согласованную подпись. */}
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {siteConfig.tagline}. Музыка и визуал.
          </p>
        </div>

        <nav aria-label="Разделы сайта" className="flex flex-col gap-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted/70">
            Разделы
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            {sitePages.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                className="transition-colors hover:text-text"
              >
                {page.label}
              </Link>
            ))}
          </div>
        </nav>

        <nav aria-label="Соцсети" className="flex flex-col gap-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted/70">
            Сигналы
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            {footerSocials.map((social) => (
              <a
                key={social.key}
                href={buildUtmLink(social.href, "footer", social.key)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-text"
              >
                {social.label}
                <span aria-hidden className="ml-1 text-halo">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </nav>
      </div>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-2 border-t border-white/8 px-5 pt-6 font-mono text-[9px] uppercase tracking-[0.22em] text-muted/70 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span>© 2026 FAIRYGLITCH.JS · мир без названия</span>
        <span>ALT. REALITY / 01</span>
      </div>
    </footer>
  );
}
