import type { CSSProperties, ReactNode } from "react";
import { withBasePath } from "@/lib/site";

type PlatformIconProps = {
  /** id площадки из musicPlatforms (lib/site.ts). */
  id: string;
  className?: string;
};

/**
 * Логотипы из public/images: это одноцветные SVG-плитки с вырезанным знаком.
 * Используем их как CSS-маску: нижний слой — цвет знака, верхний — фирменная
 * заливка плитки (цвет или градиент). Так логотип получает бренд-цвет и
 * остаётся чётким на любом размере, без внешних запросов.
 */
const MASK_LOGOS: Record<
  string,
  {
    src: string;
    /** Цвет самого знака (виден в «вырезе» маски). */
    glyph: string;
    /** Заливка плитки вокруг знака. */
    tile: string;
  }
> = {
  "yandex-music": {
    src: "/images/yandexmusik.svg",
    glyph: "#0B0B0F",
    tile: "#FFD21E",
  },
  "kion-music": {
    src: "/images/kion.svg",
    glyph: "#FFFFFF",
    tile: "linear-gradient(135deg, #A855F7 0%, #EC4899 100%)",
  },
  "vk-music": {
    src: "/images/vk_3991720.svg",
    glyph: "#FFFFFF",
    tile: "linear-gradient(135deg, #2B8BFF 0%, #0066E6 100%)",
  },
};

/**
 * Значки площадок для кнопок «Где слушать»: узнаваемые бренд-знаки
 * в скруглённой плитке. «Яндекс Музыка», КИОН и VK Музыка — из SVG-файлов
 * в public/images, остальные — инлайновые SVG.
 */
export default function PlatformIcon({ id, className }: PlatformIconProps) {
  const logo = MASK_LOGOS[id];

  if (logo) {
    const maskStyle: CSSProperties = {
      background: logo.tile,
      WebkitMaskImage: `url("${withBasePath(logo.src)}")`,
      maskImage: `url("${withBasePath(logo.src)}")`,
      WebkitMaskSize: "100% 100%",
      maskSize: "100% 100%",
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
      WebkitMaskPosition: "center",
      maskPosition: "center",
    };

    return (
      <span
        aria-hidden
        className={`relative block shrink-0 overflow-hidden rounded-[26%] ${className ?? ""}`}
      >
        <span
          className="absolute inset-0"
          style={{ background: logo.glyph }}
        />
        <span className="absolute inset-0" style={maskStyle} />
      </span>
    );
  }

  const shape = ICONS[id] ?? <GenericIcon />;

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
      className={className}
    >
      {shape}
    </svg>
  );
}

const ICONS: Record<string, ReactNode> = {
  "yandex-playlist": (
    <>
      <rect width="24" height="24" rx="6" fill="#FFD21E" />
      <path
        d="M7.4 8.4h1.4M7.4 12h1.4M7.4 15.6h1.4"
        stroke="#0B0B0F"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M11.2 8.4h5.6M11.2 12h5.6M11.2 15.6h3.6"
        stroke="#0B0B0F"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  zvuk: (
    <>
      <defs>
        <linearGradient id="fg-zvuk" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#fg-zvuk)" />
      <path
        d="M6.8 10.6v2.8M10 8v8M13 5.6v12.8M16 9.2v5.6M19.2 11v2"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </>
  ),
  "apple-music": (
    <>
      <defs>
        <linearGradient id="fg-apple" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FB5C74" />
          <stop offset="1" stopColor="#FA233B" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#fg-apple)" />
      <g transform="translate(12 12) scale(0.68) translate(-12 -12)" fill="#FFFFFF">
        <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
      </g>
    </>
  ),
  spotify: (
    <>
      <rect width="24" height="24" rx="6" fill="#1ED760" />
      <path
        d="M6.4 9.5c3.7-1.1 7.8-.8 10.9 1.2M7.2 12.6c3-.9 6.5-.6 8.9 1M8 15.6c2.3-.6 4.9-.4 6.8.8"
        fill="none"
        stroke="#0B0B0F"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </>
  ),
  "youtube-music": (
    <>
      <rect width="24" height="24" rx="6" fill="#FF0033" />
      <circle cx="12" cy="12" r="7.1" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
      <path fill="#FFFFFF" d="m10.2 8.9 4.8 3.1-4.8 3.1V8.9Z" />
    </>
  ),
};

function GenericIcon() {
  return (
    <>
      <rect width="24" height="24" rx="6" fill="#1C1F2A" />
      <path fill="#C9D8FF" d="M10 7.3v7.6a2.4 2.4 0 1 1-1.6-2.3V7.3l7-1.6v8.2a2.4 2.4 0 1 1-1.6-2.3V8.1L10 8.8V7.3Z" />
    </>
  );
}
