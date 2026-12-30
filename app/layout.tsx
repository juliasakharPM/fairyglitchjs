import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontDisplay, fontMono, fontSans } from "@/lib/fonts";
import { getOgImage } from "@/lib/seo";
import { siteConfig, siteUrl, withBasePath } from "@/lib/site";
import HaloCursor from "@/components/HaloCursor";
import RouteGlitch from "@/components/RouteGlitch";
import ScrollProgress from "@/components/ScrollProgress";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import YandexMetrika from "@/components/YandexMetrika";
import "./globals.css";

const ogImage = getOgImage();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.artistName, url: siteUrl }],
  creator: siteConfig.artistName,
  publisher: siteConfig.artistName,
  category: "music",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.shortDescription,
    images: [ogImage.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: withBasePath("/manifest.webmanifest"),
  applicationName: siteConfig.name,
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  themeColor: siteConfig.themeColor,
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang={siteConfig.lang}
      className={`dark ${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable}`}
    >
      <body className="min-h-dvh bg-bg font-sans text-text antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-elevated focus:px-5 focus:py-2.5 focus:text-sm focus:text-text"
        >
          Перейти к содержимому
        </a>
        <noscript>
          {/* Без JS анимации появления не запустятся — показываем блоки сразу. */}
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <ScrollProgress />
        <HaloCursor />
        <SiteNav />
        <RouteGlitch />
        {children}
        <SiteFooter />
        <YandexMetrika />
      </body>
    </html>
  );
}
