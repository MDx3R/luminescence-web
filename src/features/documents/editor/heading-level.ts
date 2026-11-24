const HEADING_LEVELS = [1, 2, 3] as const;

export type HeadingLevel = (typeof HEADING_LEVELS)[number];

/** Следующий уровень заголовка: H1 → H2 → H3 → H1. */
export function nextHeadingLevel(level: number): HeadingLevel {
  const index = HEADING_LEVELS.indexOf(level as HeadingLevel);
  return HEADING_LEVELS[(index + 1) % HEADING_LEVELS.length] ?? 1;
}
