import type { NextConfig } from "next";

/**
 * Сайт собирается в статический экспорт (папка out/) и деплоится на GitHub
 * Pages. Проект живёт в подпапке /fairyglitchjs, поэтому в CI задаётся
 * NEXT_PUBLIC_BASE_PATH. Локально переменная пустая — сайт в корне.
 * При переезде на свой домен достаточно не задавать NEXT_PUBLIC_BASE_PATH.
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
};

export default nextConfig;
