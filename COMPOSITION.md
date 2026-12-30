# COMPOSITION.md — контракт композиции и motion

Эталонное состояние: коммит `10e3b77` (до эксперимента `f8feafa`).
Любая последующая правка обязана сохранять эти правила. Если новый элемент
не вписывается — его не добавляем.

## 1. Общий характер

- Тёмный «Dark Ethereal / Glitch-Chic»: почти чёрный фон, холодное гало,
  один красный акцент. Никакого полноэкранного генеративного шума.
- Контент всегда в DOM. Canvas допустим только как **деликатный декор**
  (ленты в hero, вода в фоне секций) и не перекрывает текст.
- Никаких оверлеев поверх контента, «глитч-демо» и резких появлений.
- GitHub Pages: статический экспорт, `basePath`/`assetPrefix`
  (`/fairyglitchjs/`), без backend, server actions и внешних ключей.

## 2. Палитра и шрифты

| Токен | Значение | Назначение |
| --- | --- | --- |
| `--color-bg` | `#050507` | основной фон |
| `--color-surface` | `#0b0c10` | поверхности-заглушки |
| `--color-elevated` | `#12141a` | приподнятые элементы |
| `--color-text` | `#f4f6fa` | основной текст |
| `--color-muted` | `#9ba3b4` | вторичный текст |
| `--color-halo` | `#c9d8ff` | холодное гало, акцентные подписи |
| `--color-accent` | `#e11d48` | красный акцент (кнопки, метки) |

- Display: **Unbounded** (`font-display`) — заголовки, названия карточек.
- Sans: **Inter** (`font-sans`) — основной текст.
- Mono: **JetBrains Mono** (`font-mono`) — надзаголовки, метаданные, метки.
- Надзаголовок секции: `font-mono text-[10px] uppercase tracking-[0.3em] text-halo`.
- Метаданные/подписи: `font-mono text-[9px] uppercase tracking-[0.18em–0.24em] text-muted`.

## 3. Сетка и контейнеры

- Основной контейнер: `mx-auto max-w-7xl px-5 sm:px-8` (макс. 80rem / 1280px).
- Брейкпоинты Tailwind по умолчанию: `sm` 640px, `md` 768px, `lg` 1024px,
  `xl` 1280px.
- Многоколоночные блоки — только на `lg` через `grid gap-… lg:grid-cols-12`:
  - манифест на главной: левая колонка `lg:col-span-5`, правая `lg:col-span-7`,
    `lg:gap-16`;
  - релиз на главной: карточка `lg:col-span-7`, предстоящий `lg:col-span-5`;
  - история выпусков: таймлайн `lg:col-span-7`, трек-лист `lg:col-span-5`
    (`lg:sticky lg:top-24`);
  - страница релиза: заголовок `lg:col-span-4`, контент
    `lg:col-span-7 lg:col-start-6`.
- Мобильная версия — одна колонка, без горизонтального скролла
  (`body overflow-x: hidden`, `main overflow-x-clip`, проверять
  `scrollWidth === innerWidth` на 390px).
- Карточки: `glass-card` (`bg #12141a/60`, `border-white/8`, `backdrop-blur`),
  радиусы `rounded-[1.75rem]` / `rounded-[2rem]`, внутренние отступы
  `p-5 sm:p-6` (крупные — `p-6 sm:p-9`).

## 4. Вертикальный ритм и отступы

- Главная: секции `py-24 sm:py-32`; hero — отдельная сцена + текстовый блок.
- Внутренние страницы: `PageHeader` `py-14 sm:py-20`; контентные секции
  `py-12 sm:py-16`; крупные блоки (история, релиз) `py-20 sm:py-28`.
- Заголовок секции → описание: `mt-4`; описание → сетка/контент: `mt-10`.
- Сетки карточек: `gap-4 sm:gap-5` / `gap-4 lg:gap-5`.
- Внутренние интервалы карточек: `mt-2` (заголовок), `mt-3–4` (текст),
  `mt-5` / `mt-auto pt-5–6` (нижняя строка/CTA).
- Не менять эти шкалы без записи в этом файле.

## 5. Типографическая шкала

| Элемент | Классы |
| --- | --- |
| Hero H1 | `font-display text-[clamp(1.15rem,5.5vw,3.7rem)] font-extrabold uppercase leading-[0.98]` + `GlitchText`, `tracking-[0.28em]` |
| Hero tagline | `font-display text-[clamp(0.95rem,2vw,1.5rem)] font-medium leading-snug text-halo` |
| Hero intro | `text-sm sm:text-base leading-relaxed text-muted max-w-xl` |
| H1 внутренней страницы | `font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.02] font-semibold` |
| H2 секции | `font-display text-3xl sm:text-4xl lg:text-5xl font-semibold` |
| H2 релиза | `text-3xl sm:text-4xl leading-[1.08]` |
| H3 карточки | `font-display text-2xl sm:text-3xl` (крупная) или `text-xl sm:text-2xl` |
| Основной текст | `text-sm sm:text-base leading-relaxed text-muted` |
| Крупный текст манифеста | `text-base sm:text-lg leading-relaxed` |

Заголовки не переносить вручную без нужды; `text-balance`/`text-pretty`
допустимы. Длина текстов не должна ломать сетку (проверять 390px и 1280px).

## 6. Hero

- Двухчастная сцена: сверху портрет в кольце гало целиком
  (`aspect-[1500/1120] max-h-[56svh]`, `ArtImage fit="contain"`), ниже —
  текстовый блок. Текст **никогда** не накладывается на лицо.
- Слои сцены: `HeroBackdrop` (лёгкий параллакс `y: 0→12` на скролле),
  боковые/верхняя/нижняя вуали-градиенты, `RibbonsCanvas` поверх сцены
  (`opacity-40`, `pointer-events-none`).
- Кнопки героя: основная — красная pill `bg-accent` с иконкой Play;
  вторичная — `glass-card` pill. На мобиле — на всю ширину, на `sm` — по
  содержимому.
- Метрики/подпись внизу героя — `font-mono text-[9px] uppercase tracking-[0.22em]`.

## 7. Motion

- Базовый ease: `cubic-bezier(0.22, 1, 0.36, 1)` (framer-motion массив
  `[0.22, 1, 0.36, 1]`).
- Reveal при скролле (`components/Reveal.tsx`): `opacity 0→1`, `y 26→0`
  (параметр `y` можно уменьшать), длительность **0.75s**, `viewport={{ once: true, margin: "-80px" }}`.
- Stagger: задержки `delay` 0.05–0.12 c на элемент (списки/карточки —
  шаг 0.05–0.08 c, не более 2–3 одновременно анимируемых свойств).
- Hover карточек/кнопок: `hover:-translate-y-0.5` / `-translate-y-1`,
  `hover:border-halo/30`, смена цвета текста; `transition-all`/`transition-colors`
  длительностью 300–500ms. Без изменения padding/margin/размера шрифта.
- Кнопки: лёгкий `hover:scale-105` только на круглых иконках; крупные
  элементы — без масштабирования, максимум `1.01–1.02`.
- Бесконечные CSS-анимации (marquee, eq-bar, вода, волны плеера, частицы)
  перечислены в `app/globals.css`; при `prefers-reduced-motion` отключаются
  или замораживаются.
- Переходы между страницами — без глитч-оверлеев; навигация не блокируется
  и не задерживается.
- `RibbonsCanvas`: DPR ≤ 2, пауза вне вьюпорта (`IntersectionObserver`,
  `rootMargin: 120px`) и при `document.hidden`; при reduced motion — один
  статичный кадр.
- `HeroBackdrop`: при reduced motion параллакс отключён.
- Не анимировать layout-свойства (width/height/top/left) без крайней
  необходимости; не допускать скачков и layout shift.

## 8. Reduced motion

- `Reveal`: переход остаётся, но `duration: 0.01`, `delay: 0`; в CSS
  `[data-reveal] { opacity: 1 !important; transform: none !important; }`.
- CSS-медиа: все `animation-duration`/`transition-duration` → `0.01ms`,
  бесконечные декоративные анимации отключаются, `glitch-text`/`glitch-hover`
  псевдоэлементы скрываются, `water-layer`/`wave-*`/`music-*` замирают,
  `water-glint` остаётся статичным.
- `<noscript>` показывает `[data-reveal]` сразу.
- Любой новый интерактив обязан иметь статичный вариант при reduced motion.

## 9. Плеер Яндекс.Музыки

- Визуально — широкая сцена-обложка (`aspect-[4/3] sm:aspect-[16/9] lg:aspect-[120/63]`)
  с верхней строкой статуса и нижней панелью управления.
- iframe Яндекс.Музыки — аудиодвижок; декоративные слои поверх сцены имеют
  `pointer-events-none`. Управление — только через postMessage с проверкой
  `event.source`/`event.origin`; при недоступности управления — честная
  подсказка и ссылка «Открыть в Яндекс.Музыке», без эмуляции кликов.
- Не извлекать аудио, не обходить CORS, не скрапить.
- Визуальная реакция — только честная симуляция (подписана как
  `visual response / simulated`) и только если не спорит с композицией.

## 10. Карточки и списки

- Карточка: `glass-card`, скругление `1.75rem`/`2rem`, контент в потоке
  (никаких absolute-элементов, перекрывающих текст, кроме декоративных
  слоёв с `pointer-events-none`).
- Сетка карточек: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3` — только если
  карточки читаемы на 390px и не ломают ритм; иначе оставлять список.
- Трек-лист: нумерация `font-mono tabular-nums`, название обрезается
  `truncate`, длительность справа.
- Все интерактивные элементы — `button`/`a` с `aria-label` при необходимости,
  `focus-visible` — глобальный `outline: 2px solid var(--color-halo); outline-offset: 3px`.

## 11. Доступность и SEO

- Навигация и весь текст — в DOM; canvas/иконки декоративные (`aria-hidden`).
- У каждой страницы свои `title`, `description`, OG/Twitter, canonical.
- `alt` у изображений; пустые декоративные — `alt=""`.
- Контраст: основной текст `#f4f6fa` и вторичный `#9ba3b4` на `#050507`;
  акцентный красный используется для крупных элементов/подписей, не для
  мелкого текста без необходимости.
- Skip-link «Перейти к содержимому» первым элементом.

## 12. Производительность

- `iframe loading="lazy"`, изображения — `loading="lazy"` кроме hero/обложек
  первого экрана.
- Canvas-анимации ставятся на паузу вне вьюпорта и в скрытой вкладке.
- Без тяжёлых зависимостей; стек: Next.js 15, React 19, Tailwind v4,
  framer-motion, lucide-react.
