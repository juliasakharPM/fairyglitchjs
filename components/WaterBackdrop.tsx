import { siteConfig, withBasePath } from "@/lib/site";

type WaterBackdropProps = {
  className?: string;
};

/**
 * Фон «живая вода» на основе public/images/bg-eclipse-water.jpg.
 * Верхняя часть (затмение и ленты света) остаётся статичной, а вода внизу
 * анимируется: два слоя бликов расходятся встречными волнами, свет
 * отражения мягко пульсирует. Всё на CSS-трансформациях, поэтому
 * анимация не грузит процессор и отключается при prefers-reduced-motion.
 */
export default function WaterBackdrop({ className }: WaterBackdropProps) {
  const src = withBasePath(siteConfig.images.eclipse);

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover object-[50%_60%]"
      />

      {/* Волна бликов №1 */}
      <div className="water-layer water-layer-a absolute inset-0">
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-[50%_60%]"
        />
      </div>

      {/* Волна бликов №2 — идёт в противофазе и складывается по screen */}
      <div className="water-layer water-layer-b absolute inset-0 mix-blend-screen">
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-[50%_60%]"
        />
      </div>

      {/* Пульсирующее отражение света на воде */}
      <div className="water-glint absolute inset-0" />

      {/* Затемнение, чтобы текст и карточки поверх воды читались */}
      <div className="absolute inset-0 bg-gradient-to-b from-bg via-bg/55 to-bg" />
    </div>
  );
}
