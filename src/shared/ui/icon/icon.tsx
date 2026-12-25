import { cn } from "@/shared/lib/utils";

import {
  fillGlyphInners,
  iconNames,
  iconStroke,
  strokeGlyphInners,
  type IconName,
  type IconSize,
} from "./icon-glyphs";

export { iconNames, type IconName, type IconSize };

const iconSizeClass: Record<IconSize, string> = {
  xl: "size-[var(--icon-xl)]",
  lg: "size-[var(--icon-lg)]",
  md: "size-[var(--icon-md)]",
  sm: "size-[var(--icon-sm)]",
  12: "size-[var(--space-3)]",
  xs: "size-[var(--icon-xs)]",
};

export interface IconProps {
  name: IconName;
  size: IconSize;
  /** Обёртка `.ico-*`: фиксированный бокс и цвет `--muted` по умолчанию. */
  wrapped?: boolean;
  /** Доступное имя. Без него знак декоративный. */
  label?: string;
  className?: string;
  /**
   * Вызовы помечают декоративный знак. Скрытие уже ставится, когда имени
   * нет, поэтому отдельное значение атрибут не переопределяет.
   */
  "aria-hidden"?: boolean;
}

export function Icon({
  name,
  size,
  wrapped = false,
  label,
  className,
  "aria-hidden": _ariaHidden,
}: IconProps) {
  const stroke = iconStroke[size];
  const labelled = label !== undefined && label !== "";
  const svgClassName = wrapped
    ? "inline-block size-full shrink-0"
    : cn("inline-block shrink-0", iconSizeClass[size], className);

  const svg =
    name === "quick-actions" || name === "logo-dot" ? (
      <svg
        viewBox="0 0 24 24"
        role={labelled ? "img" : undefined}
        aria-label={labelled ? label : undefined}
        aria-hidden={labelled ? undefined : true}
        className={svgClassName}
        dangerouslySetInnerHTML={{ __html: fillGlyphInners[name] }}
      />
    ) : (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={labelled ? "img" : undefined}
        aria-label={labelled ? label : undefined}
        aria-hidden={labelled ? undefined : true}
        className={svgClassName}
        dangerouslySetInnerHTML={{ __html: strokeGlyphInners[name] }}
      />
    );

  if (wrapped) {
    return (
      <span
        className={cn(
          "flex shrink-0 items-center justify-center text-muted",
          iconSizeClass[size],
          className
        )}
      >
        {svg}
      </span>
    );
  }

  return svg;
}
