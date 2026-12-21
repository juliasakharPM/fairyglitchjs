import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import {
  gallerySlots,
  siteConfig,
  siteUrl,
  type GallerySlot,
} from "@/lib/site";

const GALLERY_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"] as const;

/** Проверяет наличие файла в public/ (только для серверных модулей). */
export function publicFileExists(publicPath: string): boolean {
  return existsSync(
    path.join(process.cwd(), "public", publicPath.replace(/^\/+/, "")),
  );
}

/** Возвращает существующую OG-обложку, иначе — vk-cover.jpg. */
export function resolveOgImage(): string {
  const candidate = siteConfig.images.og;
  return publicFileExists(candidate) ? candidate : siteConfig.images.ogFallback;
}

export function getOgImage() {
  return {
    url: resolveOgImage(),
    width: 1200,
    height: 630,
    alt: "Тёмная обложка FAIRYGLITCH.JS с холодным гало и тонкими лентами света",
  };
}

export function absoluteUrl(pathname = "/"): string {
  return `${siteUrl}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

/**
 * Метаданные внутренней страницы: title подставляется в шаблон из layout
 * («%s — FAIRYGLITCH.JS»), canonical и Open Graph строятся от пути страницы.
 */
export function pageMetadata({
  title,
  description,
  path: pagePath,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const image = getOgImage();
  const fullTitle = `${title} — ${siteConfig.name}`;

  return {
    title,
    description,
    alternates: { canonical: pagePath },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: pagePath,
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}

export type GalleryItem = Omit<GallerySlot, "basename"> & {
  /** null — файл ещё не добавлен, показывается заглушка слота. */
  src: string | null;
};

/**
 * Собирает галерею: для каждого слота ищет файл с подходящим расширением.
 * Если файла нет — слот остаётся заглушкой.
 */
export function getGalleryItems(): GalleryItem[] {
  return gallerySlots.map(({ basename, ...slot }) => {
    const extension = GALLERY_EXTENSIONS.find((ext) =>
      publicFileExists(`/images/gallery/${basename}.${ext}`),
    );

    return {
      ...slot,
      src: extension ? `/images/gallery/${basename}.${extension}` : null,
    };
  });
}
