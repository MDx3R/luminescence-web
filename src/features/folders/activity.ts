import type { ChatEntry } from "@/features/folders/model";
import { formatActivityTime, formatDayMonth } from "@/lib/activity-time";

/**
 * Подпись времени у чата в дереве. Завершённый запуск графа помечается
 * датой, как документ; обычный чат и идущий запуск — давностью.
 */
export function chatActivityLabel(chat: ChatEntry, now: string): string | null {
  if (!chat.lastActivityAt) return null;
  if (chat.startedFromGraph && !chat.status) {
    return formatDayMonth(chat.lastActivityAt);
  }
  return formatActivityTime(chat.lastActivityAt, now);
}
