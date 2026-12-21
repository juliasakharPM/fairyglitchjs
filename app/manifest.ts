import type { MetadataRoute } from "next";
import { siteConfig, withBasePath } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.title,
    short_name: "FAIRYGLITCH",
    description: siteConfig.description,
    lang: siteConfig.lang,
    dir: "ltr",
    start_url: withBasePath("/"),
    scope: withBasePath("/"),
    display: "standalone",
    orientation: "portrait-primary",
    background_color: siteConfig.themeColor,
    theme_color: siteConfig.themeColor,
    categories: ["music", "entertainment", "art"],
    icons: [
      {
        src: withBasePath("/icon.svg"),
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: withBasePath("/icon.svg"),
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
