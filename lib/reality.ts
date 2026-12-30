/**
 * Seed-утилиты «компилятора реальности»: детерминированный PRNG, палитры,
 * нормализация seed и работа с query-параметрами ?seed=&track=.
 *
 * Модуль чистый (без DOM и без импортов из lib/site), поэтому его можно
 * безопасно использовать и на сервере (SSR), и в клиентских компонентах.
 */

/** Детерминированный хеш строки (FNV-1a, 32 бита). */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32 — быстрый детерминированный PRNG. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** PRNG, заведённый от строкового seed. */
export function seededRandom(seed: string): () => number {
  return mulberry32(hashString(seed || "fairyglitch"));
}

/**
 * Палитры сцен. Первый цвет — основное свечение, второй — вторичное,
 * третий — акцент, четвёртый — подсветка. Палитра выбирается детерминированно
 * от seed (это эстетика, а не заявленные характеристики трека).
 */
export const REALITY_PALETTES: ReadonlyArray<readonly string[]> = [
  ["#C9D8FF", "#8EA2D9", "#E11D48", "#F4F6FA"],
  ["#E11D48", "#FB7185", "#C9D8FF", "#FFE4E6"],
  ["#A855F7", "#C084FC", "#E11D48", "#EDE9FE"],
  ["#7DD3FC", "#60A5FA", "#C9D8FF", "#E0F2FE"],
  ["#F472B6", "#FB7185", "#C9D8FF", "#FCE7F3"],
  ["#93C5FD", "#C9D8FF", "#E11D48", "#F8FAFC"],
];

/** Возвращает палитру, детерминированно выбранную по seed. */
export function paletteForSeed(seed: string): string[] {
  const rng = seededRandom(`palette:${seed}`);
  const index = Math.floor(rng() * REALITY_PALETTES.length) % REALITY_PALETTES.length;
  return [...REALITY_PALETTES[index]];
}

const SEED_PATTERN = /^[a-z0-9][a-z0-9._-]{0,47}$/;

/** Приводит seed из URL/ввода к безопасному виду; null — если не подходит. */
export function normalizeSeed(input: string | null | undefined): string | null {
  if (!input) return null;
  const value = input.trim().toLowerCase();
  if (!SEED_PATTERN.test(value)) return null;
  return value;
}

/** Новый случайный seed вида «fg-k3f9a2». */
export function createRandomSeed(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(7);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = "";
  for (let i = 0; i < bytes.length; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `fg-${code}`;
}

export type RealityQuery = {
  seed: string | null;
  trackId: string | null;
};

/** Читает ?seed=&track= из query-строки (или из location.search). */
export function parseRealityQuery(search: string): RealityQuery {
  const params = new URLSearchParams(search);
  return {
    seed: normalizeSeed(params.get("seed")),
    trackId: (params.get("track") ?? "").trim() || null,
  };
}

/** Собирает query-строку состояния реальности (без ведущего «?»). */
export function buildRealityQuery({
  seed,
  trackId,
}: {
  seed?: string | null;
  trackId?: string | null;
}): string {
  const params = new URLSearchParams();
  if (seed) params.set("seed", seed);
  if (trackId) params.set("track", trackId);
  const query = params.toString();
  return query ? `?${query}` : "";
}

/**
 * Честная симуляция темпа: если реального BPM нет, берём органический
 * «пульс» 62–104 уд/мин, детерминированный от seed. Это не данные трека,
 * а только параметр визуального отклика.
 */
export function simulatedTempo(seed: string, bpm: number | null | undefined): number {
  if (typeof bpm === "number" && Number.isFinite(bpm) && bpm > 0) return bpm;
  const rng = seededRandom(`tempo:${seed}`);
  return 62 + rng() * 42;
}

/** Случайный элемент массива с переданным PRNG. */
export function pickWith<T>(items: readonly T[], rng: () => number): T {
  if (items.length === 0) throw new Error("pickWith: empty array");
  return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
}
