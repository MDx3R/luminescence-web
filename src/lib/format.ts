const ONE_DECIMAL = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const TWO_DECIMALS = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const INTEGER = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
const CLOCK = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Moscow",
});
const DAY = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Europe/Moscow",
});

/** Целое с разрядами: «18 400». */
export function formatInteger(value: number): string {
  return INTEGER.format(value);
}

/** Число с одним знаком после запятой: «18,4». */
export function formatOneDecimal(value: number): string {
  return ONE_DECIMAL.format(value);
}

/** Тысячи с одним знаком: «18,4 тыс.». */
export function formatThousands(value: number): string {
  return `${formatOneDecimal(value / 1000)} тыс.`;
}

/** Длительность с десятыми: «14,0 с». */
export function formatSeconds(ms: number): string {
  return `${formatOneDecimal(ms / 1000)} с`;
}

/** Длительность в целых секундах: «14 с». */
export function formatWholeSeconds(ms: number): string {
  return `${INTEGER.format(Math.round(ms / 1000))} с`;
}

/** Токены коротко, как в сводках запусков: «86k», «1,1M». */
export function formatTokens(tokens: number): string {
  return tokens >= 1_000_000
    ? `${formatOneDecimal(tokens / 1_000_000)}M`
    : `${formatInteger(Math.round(tokens / 1000))}k`;
}

/** Стоимость в целых рублях: «8 ₽». */
export function formatCost(rubles: number): string {
  return `${formatInteger(rubles)} ₽`;
}

/** Стоимость в рублях: «2,1 ₽». */
export function formatRubles(value: number): string {
  return `${ONE_DECIMAL.format(value)} ₽`;
}

/** Время суток по Москве: «14:02». */
export function formatClock(at: string): string {
  return CLOCK.format(Date.parse(at));
}

/** День и время по Москве: «24.10 15:40». */
export function formatDayTime(at: string): string {
  const time = Date.parse(at);
  return `${DAY.format(time)} ${CLOCK.format(time)}`;
}

/** Таймер записи: «0:07», «1:05». */
export function formatTimer(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Релевантность фрагмента: «0,91». */
export function formatRelevance(value: number): string {
  return TWO_DECIMALS.format(value);
}

/** Доля в процентах для легенды: «58%», мелкие доли — «<1%». */
export function formatShare(part: number, total: number): string {
  const share = part / total;
  return share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`;
}

/** Параметр модели, как в её настройках: «1.0», «0.95». */
export function formatParameter(value: number): string {
  return Number.isInteger(value) ? value.toFixed(1) : String(value);
}
