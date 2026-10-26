/**
 * Цвета наконечников рёбер. xyflow строит из цвета id маркера, поэтому
 * CSS-переменная здесь не подходит; значения повторяют --color-edge и
 * --color-rework из globals.css.
 */
export const MARKER_COLORS = {
  edge: "#A8A59B",
  rework: "#E8590C",
} as const;
