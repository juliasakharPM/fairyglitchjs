import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import Gallery from "@/components/Gallery";
import PageHeader from "@/components/PageHeader";
import { getGalleryItems, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Галерея",
  // TODO: content — заменить на согласованное описание (см. content/AUDIT.md).
  description: "Галерея FAIRYGLITCH.JS: кадры и обложки.",
  path: "/gallery",
});

export default function GalleryPage() {
  const galleryItems = getGalleryItems();
  const hasGalleryPhotos = galleryItems.some((item) => item.src !== null);

  return (
    <main id="main" className="relative overflow-x-clip pb-24 sm:pb-32">
      {/* TODO: content — описание раздела заменено нейтральной заглушкой. */}
      <PageHeader
        eyebrow="Галерея / 03"
        title="Галерея"
        description="Слоты для будущих кадров. Фотографии появятся здесь позже."
        meta={
          <p className="flex shrink-0 items-center gap-2 self-start font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
            <Sparkles className="size-3.5 text-accent" aria-hidden />
            {hasGalleryPhotos ? "Нажмите на кадр" : "Скоро пополнение"}
          </p>
        }
      />

      <section className="relative py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Gallery items={galleryItems} />
        </div>
      </section>
    </main>
  );
}
