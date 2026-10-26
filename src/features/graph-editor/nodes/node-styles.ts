import type { CSSProperties } from "react";

/** Подсветка выбранного узла цветом его типа; принимает и CSS-переменные. */
export function selectionGlow(color: string): CSSProperties {
  return {
    borderColor: color,
    boxShadow: `0 0 0 3px color-mix(in srgb, ${color} 13%, transparent), 0 4px 18px color-mix(in srgb, ${color} 20%, transparent)`,
  };
}

/** Видимый порт передачи у агента: белый кружок на границе карточки. */
export const handoffPortClassName =
  "size-2.5 rounded-full border-[1.5px] border-edge bg-surface";

/** Порт есть, но не рисуется: рёбра просто подходят к краю узла. */
export const hiddenPortClassName = "size-2 border-0 bg-transparent opacity-0";
