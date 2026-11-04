import type { ChatEntry } from "@/features/folders/model";
import { formatActivityTime } from "@/lib/activity-time";

/** Подпись времени у чата в дереве: давность последней активности. */
export function chatActivityLabel(chat: ChatEntry, now: string): string | null {
  if (!chat.lastActivityAt) return null;
  return formatActivityTime(chat.lastActivityAt, now);
}
