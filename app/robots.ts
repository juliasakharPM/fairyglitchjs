import type { MetadataRoute } from "next";
import { siteUrl, withBasePath } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Страница релиза «Красный капюшон» не индексируется и не публикуется
        // в карте сайта: она открывается только кликом по релизу на сайте.
        disallow: withBasePath("/music/red-hood"),
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
