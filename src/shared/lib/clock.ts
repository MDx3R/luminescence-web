/**
 * Часы приложения. В демо время заморожено, чтобы давность в списках не
 * зависела от дня показа и совпадала при пререндере и в браузере. С настоящим
 * бэкендом здесь появится текущее время.
 */
export const DEMO_NOW = "2026-10-25T14:10:00+03:00";

let clockOverride: string | null = null;

/**
 * Позволяет тестам переопределять текущее время без подмены живого стенда.
 * Передайте `null`, чтобы вернуться к дефолтным часам.
 */
export function setClockOverride(iso: string | null): void {
  clockOverride = iso;
}

/**
 * Проверяет, подменены ли часы в браузере (например, через Playwright
 * `page.clock.install(...)`), чтобы тестовые прогоны могли фиксировать дату
 * без влияния на SSR и обычный стенд.
 */
function isBrowserFakeClock(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    return !Function.prototype.toString
      .call(Date.now)
      .includes("[native code]");
  } catch {
    return false;
  }
}

export function getNow(): string {
  if (clockOverride !== null) {
    return clockOverride;
  }
  if (isBrowserFakeClock()) {
    return new Date(Date.now()).toISOString();
  }
  return DEMO_NOW;
}
