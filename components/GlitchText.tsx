import type { ElementType, ReactNode } from "react";

type GlitchTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
};

/**
 * Логотип с широким трекингом и редким глитчем при наведении.
 * Дублирующие слои рисуются через ::before/::after из data-text.
 */
export default function GlitchText({
  text,
  as: Tag = "span",
  className,
  children,
}: GlitchTextProps) {
  return (
    <Tag
      data-text={text}
      className={["glitch-hover tracking-[0.35em]", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children ?? text}
    </Tag>
  );
}
