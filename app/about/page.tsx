import type { Metadata } from "next";
import { ArrowUpRight, HandCoins, QrCode } from "lucide-react";
import ArtImage from "@/components/ArtImage";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { pageMetadata, publicFileExists } from "@/lib/seo";
import {
  buildUtmLink,
  manifestoFacts,
  manifestoParagraphs,
  siteConfig,
  supportLinks,
} from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Обо мне",
  // TODO: content — заменить на согласованное описание (см. content/AUDIT.md).
  description: "FAIRYGLITCH.JS: манифест, поддержка проекта и контакты.",
  path: "/about",
});

export default function AboutPage() {
  const qrSrc = publicFileExists(siteConfig.images.supportQr)
    ? siteConfig.images.supportQr
    : null;

  return (
    <main id="main" className="relative overflow-x-clip pb-10">
      <PageHeader
        eyebrow="Обо мне / 04"
        title={
          <>
            Обо <span className="text-halo">мне</span>
          </>
        }
        description={siteConfig.tagline}
      />

      {/* МАНИФЕСТ И ПОРТРЕТ */}
      <section className="relative py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start lg:gap-14">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm lg:sticky lg:top-28 lg:max-w-none">
              <div
                aria-hidden
                className="halo-radial absolute -inset-8 -z-10 rounded-full opacity-70 blur-3xl"
              />
              <ArtImage
                src={siteConfig.images.portrait}
                alt="Портрет FAIRYGLITCH.JS в чёрном на фоне холодного гало"
                fill
                mask="radial"
                sizes="(max-width: 1023px) 80vw, 420px"
                className="aspect-[3/4] rounded-[2rem] border border-white/10"
              />
              <div className="mt-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
                <span>FAIRYGLITCH.JS · self-portrait</span>
                <span className="text-halo/70">01 / 04</span>
              </div>
            </div>
          </Reveal>

          <div className="min-w-0 lg:col-span-7">
            <Reveal>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                Манифест
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.05] sm:text-4xl lg:text-5xl">
                Мир без названия
                <br />
                <span className="text-halo">уже существует</span>
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-muted sm:text-base">
                {manifestoParagraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.16}>
              <dl className="mt-8 grid max-w-2xl gap-4 border-t border-white/8 pt-6 sm:grid-cols-2">
                {manifestoFacts.map((fact) => (
                  <div key={fact.term}>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
                      {fact.term}
                    </dt>
                    <dd className="mt-1.5 text-sm text-text/90">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ПОДДЕРЖАТЬ: QR + ссылки на чаевые */}
      <section
        id="support"
        className="relative isolate overflow-hidden py-20 sm:py-28"
      >
        <ArtImage
          src={siteConfig.images.eclipse}
          alt=""
          fill
          blend="screen"
          sizes="100vw"
          objectPosition="center 40%"
          className="absolute inset-0 -z-10 opacity-40"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-b from-bg via-bg/75 to-bg"
        />

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="glass-card grid gap-8 rounded-[2rem] p-6 sm:p-9 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-10">
              <div className="min-w-0 lg:col-span-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-halo">
                  Поддержать
                </p>
                <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.05] sm:text-4xl">
                  Поддержать <span className="text-halo">проект</span>
                </h2>
                {/* TODO: content — заменить на согласованный текст. */}
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                  Ссылки для поддержки проекта и QR-код появятся здесь позже.
                </p>

                {supportLinks.length > 0 ? (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {supportLinks.map((link) => (
                      <a
                        key={link.id}
                        href={buildUtmLink(link.href, "support", link.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-card inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-text transition-colors hover:border-halo/40 hover:text-halo"
                      >
                        <HandCoins className="size-3.5 text-accent" aria-hidden />
                        {link.label}
                        <ArrowUpRight className="size-3.5 text-halo" aria-hidden />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-dashed border-white/15 px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/80">
                    <HandCoins className="size-3.5 text-accent" aria-hidden />
                    Ссылки на чаевые появятся здесь позже
                  </p>
                )}
              </div>

              <div className="flex justify-center lg:col-span-5 lg:justify-end">
                {qrSrc ? (
                  <div className="w-full max-w-[14rem] rounded-[1.6rem] bg-white p-3 shadow-[0_24px_60px_-24px_rgba(201,216,255,0.45)]">
                    <ArtImage
                      src={qrSrc}
                      alt="QR-код для поддержки FAIRYGLITCH.JS"
                      width={480}
                      height={480}
                      unoptimized
                      className="rounded-xl"
                    />
                  </div>
                ) : (
                  <div
                    role="img"
                    aria-label="QR-код для поддержки скоро появится"
                    className="relative grid aspect-square w-full max-w-[14rem] place-items-center overflow-hidden rounded-[1.6rem] border border-dashed border-white/15 bg-white/[0.02]"
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-[radial-gradient(75%_65%_at_50%_35%,rgb(201_216_255/0.08),transparent_70%)]"
                    />
                    <div className="relative flex flex-col items-center gap-3 text-center">
                      <QrCode
                        className="size-14 text-halo/70"
                        strokeWidth={1.3}
                        aria-hidden
                      />
                      <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted/80">
                        QR-код скоро
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
