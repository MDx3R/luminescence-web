/**
 * Геометрия узлов холста. Размеры фиксированы, как в утверждённом макете:
 * по ним строятся рамки этапов, порты инструментов и раскладка подузлов.
 */
export const NODE_SIZE = {
  agent: { width: 220, height: 112 },
  hilt: { width: 168, height: 76 },
  input: { width: 88, height: 48 },
  output: { width: 112, height: 48 },
  tool: { width: 76, height: 82 },
} as const;

/** Расстояние между портами инструментов под агентом. */
export const TOOL_SLOT_SPACING = 76;

/** Отступ подузлов инструментов от нижнего края агента. */
export const TOOL_ROW_GAP = 64;

/** Смещение порта инструмента от левого края агента: порты центрируются. */
export function toolSlotOffset(index: number, count: number): number {
  return (
    NODE_SIZE.agent.width / 2 + (index - (count - 1) / 2) * TOOL_SLOT_SPACING
  );
}
