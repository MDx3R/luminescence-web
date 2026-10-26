/**
 * Цвета холста, которые xyflow принимает только значением, а не
 * CSS-переменной: из цвета маркера строится его id, а мини-карта красит узлы
 * атрибутами SVG. Значения повторяют токены из globals.css.
 */
export const CANVAS_COLORS = {
  /** --color-edge */
  edge: "#A8A59B",
  /** --color-rework */
  rework: "#E8590C",
  /** --color-accent */
  accent: "#5B5BD6",
  /** Пастельные тона узлов на мини-карте, как в макете. */
  minimap: {
    agent: "#C7C7F0",
    hilt: "#EBCB8E",
    group: "#B9CDF5",
    tool: "#A6D8D2",
    terminal: "#9BD3B8",
  },
} as const;
