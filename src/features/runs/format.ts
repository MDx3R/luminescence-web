import type { RunState, StepStats } from "@/features/runs/model";
import { formatDayMonth } from "@/lib/activity-time";
import { getNow } from "@/lib/clock";
import {
  formatClock,
  formatDayTime,
  formatInteger,
  formatOneDecimal,
} from "@/lib/format";

/** «4 мин»; меньше минуты — «<1 мин». */
export function formatMinutes(minutes: number): string {
  return minutes < 1 ? "<1 мин" : `${formatInteger(minutes)} мин`;
}

/** Токены коротко, как в сводке запуска: «86k», «1,1M». */
export function formatTokens(tokens: number): string {
  return tokens >= 1_000_000
    ? `${formatOneDecimal(tokens / 1_000_000)}M`
    : `${formatInteger(Math.round(tokens / 1000))}k`;
}

/** Стоимость в целых рублях: «8 ₽». */
export function formatCost(rubles: number): string {
  return `${formatInteger(rubles)} ₽`;
}

/** «4 мин · 86k токенов · 8 ₽». */
export function formatStats(stats: StepStats): string {
  return [
    formatMinutes(stats.minutes),
    `${formatTokens(stats.tokens)} токенов`,
    formatCost(stats.costRub),
  ].join(" · ");
}

/** Сколько идёт шаг по часам запуска. */
export function stepElapsed(state: RunState, stepId: string): string {
  const run = state.steps[stepId];
  return run ? formatMinutes(state.clock - run.startedAt) : "";
}

function isToday(at: string): boolean {
  return formatDayMonth(at) === formatDayMonth(getNow());
}

/** Время сообщения: сегодня — «14:02», раньше — «21.10 10:14». */
export function formatMessageTime(at: string): string {
  return isToday(at) ? formatClock(at) : formatDayTime(at);
}

/** Когда менялся файл: сегодня — «14:06», раньше — «21.10». */
export function formatChangeTime(at: string): string {
  return isToday(at) ? formatClock(at) : formatDayMonth(at);
}
