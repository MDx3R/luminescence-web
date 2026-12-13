import { formatInteger } from "@/shared/lib/format";

/** Целое с обычным пробелом между разрядами: «1 284». */
export function formatGrouped(value: number): string {
  return formatInteger(value).replace(/\s/g, " ");
}

/** Токены коротко: «18 тыс.», «1,24 млн». */
export function formatTokens(value: number): string {
  if (value >= 1_000_000) {
    const digits = value >= 10_000_000 ? 1 : 2;
    return `${(value / 1_000_000).toFixed(digits).replace(".", ",")} млн`;
  }
  if (value >= 1000) return `${Math.round(value / 1000)} тыс.`;
  return String(value);
}

/** Цена без копеек: «990 ₽». */
export function formatWholeRubles(value: number): string {
  return `${formatGrouped(value)} ₽`;
}
