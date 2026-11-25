"use client";

import {
  fillGlyphInners,
  iconBox,
  iconNames,
  iconStroke,
  strokeGlyphInners,
  type IconName,
  type IconSize,
} from "@/components/icon-glyphs.generated";
import { cn } from "@/lib/utils";

export { iconNames, type IconName, type IconSize };

type IconProps = {
  name: IconName;
  size: IconSize;
  /** Доступное имя. Без него знак декоративный. */
  label?: string;
  className?: string;
  /**
   * Вызовы помечают декоративный знак. Скрытие уже ставится, когда имени
   * нет, поэтому отдельное значение атрибут не переопределяет.
   */
  "aria-hidden"?: boolean;
};

function Icon({
  name,
  size,
  label,
  className,
  "aria-hidden": _ariaHidden,
}: IconProps) {
  const box = iconBox[size];
  const stroke = iconStroke[size];
  const labelled = label !== undefined && label !== "";
  const classNames = cn("inline-block shrink-0", className);
  const frame = { width: box, height: box };

  if (name === "quick-actions" || name === "logo-dot") {
    return (
      <svg
        viewBox="0 0 24 24"
        role={labelled ? "img" : undefined}
        aria-label={labelled ? label : undefined}
        aria-hidden={labelled ? undefined : true}
        className={classNames}
        style={frame}
        dangerouslySetInnerHTML={{ __html: fillGlyphInners[name] }}
      />
    );
  }

  const inner = strokeGlyphInners[name];
  return (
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
      className={classNames}
      style={frame}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

export { Icon };