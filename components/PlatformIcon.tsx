import type { ReactNode } from "react";

type PlatformIconProps = {
  /** id площадки из musicPlatforms (lib/site.ts). */
  id: string;
  className?: string;
};

/**
 * Значки площадок для кнопок «Где слушать»: узнаваемые бренд-знаки
 * в скруглённой плитке. Инлайновые SVG — без внешних запросов и работают
 * в статическом экспорте.
 */
export default function PlatformIcon({ id, className }: PlatformIconProps) {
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

const YANDEX_TILE = (
  <>
    <rect width="24" height="24" rx="6" fill="#FFD21E" />
    <path
      fill="#0B0B0F"
      fillRule="evenodd"
      d="M15.3 5.5h-4.1C8 5.5 6.1 7.2 6.1 9.7c0 2 1.2 3.4 3 4L5.8 18.5h3.5l2.9-4.4h3.1V5.5Zm-2.9 2.3h-1.2c-1.3 0-2.2.8-2.2 2s.9 2 2.2 2h1.2V7.8Z"
    />
    <path fill="#0B0B0F" d="M15.3 5.5h3v13h-3z" />
  </>
);

const ICONS: Record<string, ReactNode> = {
  "yandex-music": YANDEX_TILE,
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
  "vk-music": (
    <>
      <rect width="24" height="24" rx="6" fill="#0077FF" />
      <path
        fill="#FFFFFF"
        d="M4.4 8.2c.25 4.7 2.5 7.6 5.35 7.6h1.95V8.2h-2.2v4.5c-.95-.6-1.8-2.2-2.1-4.5H4.4Zm9.4 0v7.6h2.15v-2.35l.8-.9 2.05 3.25h2.55l-3.1-4.6 2.8-3h-2.55l-2.55 2.9V8.2h-2.15Z"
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
  "kion-music": (
    <>
      <defs>
        <linearGradient id="fg-kion" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#fg-kion)" />
      <path
        d="M8 6.6v10.8M16.4 6.6 9.6 12l6.8 5.4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17.6" cy="7.6" r="1.2" fill="#FFFFFF" />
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
