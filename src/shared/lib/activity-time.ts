import { formatCount } from "@/shared/lib/plural";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const DAY_MONTH = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Europe/Moscow",
});

/**
 * Короткая давность для списков: «2 ч», «3 дня», «нед.», «21.10». Свежее
 * часа подписи нет: о живом чате говорит его статус.
 */
export function formatActivityTime(at: string, now: string): string | null {
  const elapsed = Date.parse(now) - Date.parse(at);
  if (elapsed < HOUR) return null;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} ч`;
  if (elapsed < 7 * DAY) {
    return formatCount(Math.floor(elapsed / DAY), ["день", "дня", "дней"]);
  }
  if (elapsed < 14 * DAY) return "нед.";
  return formatDayMonth(at);
}

/** Дата без года: «21.10». */
export function formatDayMonth(at: string): string {
  return DAY_MONTH.format(Date.parse(at));
}
