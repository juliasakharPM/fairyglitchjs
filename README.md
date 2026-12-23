# FAIRYGLITCH.JS — сайт-витрина

Многостраничный сайт-витрина артиста: Next.js (App Router, TypeScript) + Tailwind CSS v4 + Framer Motion + Lucide React.

## Запуск

```bash
npm install
npm run dev
```

Проверка типов: `npm run typecheck`. Продакшен-сборка — статический экспорт в `out/`: `npm run build`, локальный просмотр — `npm run preview` (открывает `http://localhost:3123/fairyglitchjs/`, как на GitHub Pages).
Переменные окружения — см. `.env.example` (`NEXT_PUBLIC_*` подставляются на этапе сборки, после правок нужен `npm run build`).

## Деплой (GitHub Pages, временно)

Сайт автоматически собирается и публикуется на GitHub Pages workflow `.github/workflows/deploy-pages.yml` при каждом пуше в `main`:

**https://juliasakharPM.github.io/fairyglitchjs/**

- `next.config.ts` переведён на `output: "export"` + `trailingSlash: true`, изображения — `unoptimized`; `public/.nojekyll` сохраняет папку `_next`.
- В CI задаются `NEXT_PUBLIC_BASE_PATH=/fairyglitchjs` (подпапка проекта) и `NEXT_PUBLIC_SITE_URL=https://juliasakharPM.github.io/fairyglitchjs`. `ArtImage` и `manifest.ts` сами добавляют `basePath` к путям в `public/`, `SiteNav` нормализует `usePathname`.
- Необязательные переменные (`NEXT_PUBLIC_YM_ID`, ссылки на площадки и т. д.) можно задать в GitHub: Settings → Secrets and variables → Actions → Variables. Незаданные переменные GitHub Actions подставляет как пустую строку, поэтому `lib/site.ts` (`envValue`) трактует пустое значение как «не задано» и берёт дефолт — иначе ссылки соцсетей и площадок превращались бы в `href=""`.
- **Переезд на свой домен:** в `next.config.ts`/workflow убрать `NEXT_PUBLIC_BASE_PATH`, в workflow поменять `NEXT_PUBLIC_SITE_URL` на домен (или задать в `.env.local` перед сборкой) и при необходимости прописать `CNAME` в `public/`. После этого canonical, sitemap, robots и JSON-LD автоматически будут указывать на новый домен.

## Страницы

| Путь | Что там |
| --- | --- |
| `/` | Hero (портрет в кольце гало + текст под ним, без наложений; внизу — кнопка «Слушать музыку» → `/music`), манифест (текстовый разворот), блок «Сейчас» (свежий релиз «Красный капюшон» и предстоящий «Алхимия души»), соцсети |
| `/music` | Полноширинный плеер на 11 треков (обложка `og-cover.jpg`, play/пауза, переключение, раскрывающийся список треков), блок «Где слушать» — кнопки площадок с логотипами и названиями (UTM-метки), ниже — «История выпусков» (таймлайн «Красного капюшона» и «Алхимии души») и «Трек-лист» на фоне анимированной воды `bg-eclipse-water.jpg` |
| `/music/red-hood` | Служебная страница релиза «Красный капюшон: Приглашение в сказку в алом свете»: обложка, история создания (`releaseStory` в `lib/site.ts`), трек-лист из пяти треков с описаниями, послесловие. Не индексируется (`noindex`, `disallow` в `robots.txt`) и не входит в `sitemap.xml` — открывается только кликом по релизу на главной или на `/music` |
| `/clips` | Клипы (4 вертикальные заглушки) |
| `/gallery` | Фотогалерея с лайтбоксом (пока заглушки) |
| `/about` | «Обо мне»: портрет, манифест, блок «Поддержать» (QR-код и ссылки на чаевые) |

Шапка (`components/SiteNav.tsx`) и футер (`components/SiteFooter.tsx`) общие для всех страниц и подключены в `app/layout.tsx`. В шапке — только разделы сайта; на мобильных — кнопка-бургер с теми же разделами. На главной релизы («Красный капюшон» и «Алхимия души») показаны в блоке «Сейчас», а на `/music` — в «Истории выпусков» (хронологический таймлайн, а не карточки-дубли). Блок «Где слушать» (`components/PlatformLinks.tsx`, логотипы — `components/PlatformIcon.tsx`) находится на `/music` сразу под плеером; в плеере переходов на площадки нет.

## Где что менять

- **Ссылки, соцсети, площадки, тексты** — `lib/site.ts` (`socials`, `musicPlatforms`, `release`, `releaseStory`, `upcomingRelease`, `manifestoParagraphs`, `supportLinks`, `clipSlots`, `gallerySlots`). Дефолты площадок можно переопределить через `.env.local` (см. `.env.example`).
- **Страница релиза «Красный капюшон»** — `app/music/red-hood/page.tsx`; история создания, подписи к трекам и послесловие — в `releaseStory` (`lib/site.ts`). На неё ведут карточка релиза на главной и карточка «Красного капюшона» в «Истории выпусков» на `/music`.
- **Обложка «Алхимии души»** — положите файл в `public/images/alchemy-cover.jpg` (путь задан в `siteConfig.images.upcoming`). Если файла нет, показывается fallback-градиент с названием релиза.
- **QR-код для поддержки** — положите файл в `public/images/support-qr.png` (`siteConfig.images.supportQr`). Ссылки на чаевые добавьте объектами `{ id, label, kind, href }` в `supportLinks` в `lib/site.ts`.
- **Галерея** — файлы `photo-01…04.(jpg|jpeg|png|webp|avif)` в `public/images/gallery/` (подробности — в `public/images/gallery/README.md`).
- **Клипы** — пока заглушки из `clipSlots`; разметка карточек в `app/clips/page.tsx`.
- **Обложка «Красного капюшона»** — `public/images/oblogakk.jpg` (`siteConfig.images.release`).
- **SEO** — `app/layout.tsx`, `metadata` страниц, `lib/seo.ts` (`pageMetadata`), `app/sitemap.ts`, `app/robots.ts`, JSON-LD на главной в `app/page.tsx`.
- **Метрика** — `NEXT_PUBLIC_YM_ID` (компонент `components/YandexMetrika.tsx`, скрипт грузится лениво).
- После добавления новых файлов в `public/` пересоберите сайт (`npm run build`), чтобы статические страницы их увидели.

## Структура

- `app/layout.tsx` — общие `metadata`, шрифты, шапка, футер, прогресс скролла, курсор-гало, Метрика.
- `app/page.tsx`, `app/music/page.tsx`, `app/clips/page.tsx`, `app/gallery/page.tsx`, `app/about/page.tsx` — страницы.
- `app/globals.css` — дизайн-система: токены `@theme`, базовые стили, утилиты, анимации волн и глитча.
- `components/` — `SiteNav`, `PlatformLinks` + `PlatformIcon` (кнопки «Где слушать» с логотипами), `SiteFooter`, `PageHeader`, `MusicSection` (плеер), `ReleaseHistory` (таймлайн выпусков), `TrackList` (трек-лист), `WaterBackdrop` (анимированная вода на `bg-eclipse-water.jpg`), `ArtImage` (картинка с fallback), `Gallery` (лайтбокс), `HeroBackdrop`, `PlayerWaves`, `Reveal`, `GlitchText`, `HaloCursor`, `ScrollProgress`, `RibbonsCanvas`, `YandexMetrika`.
- `lib/site.ts` — контент и настройки, `lib/seo.ts` — SEO-хелперы, `lib/fonts.ts` — шрифты.

## Токены

| Токен | Значение | Примеры классов |
| --- | --- | --- |
| `bg` | `#050507` | `bg-bg` |
| `surface` | `#0B0C10` | `bg-surface` |
| `elevated` | `#12141A` | `bg-elevated` |
| `text` | `#F4F6FA` | `text-text` |
| `muted` | `#9BA3B4` | `text-muted` |
| `halo` | `#C9D8FF` | `text-halo`, `border-halo/30`, `bg-halo/10` |
| `accent` | `#E11D48` | `bg-accent`, `text-accent` |
