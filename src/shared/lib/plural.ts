/**
 * Русское склонение по числу: pluralize(5, ["агент", "агента", "агентов"]).
 */
export function pluralize(
  count: number,
  [one, few, many]: readonly [one: string, few: string, many: string]
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Число вместе со словом: "3 агента". */
export function formatCount(
  count: number,
  forms: readonly [one: string, few: string, many: string]
): string {
  return `${count} ${pluralize(count, forms)}`;
}
