import type { ChatStatus, FolderTree } from "@/features/folders/model";
import { chatStatusLabel } from "@/features/folders/status";
import { findTopFolder, listChats } from "@/features/folders/tree";
import type { GraphChat } from "@/features/graphs/model";
import { formatDayMonth } from "@/lib/activity-time";
import { formatCost, formatTokens } from "@/lib/format";

/** Чат графа в правой панели редактора. */
export type GraphChatRow = {
  chatId: string;
  name: string;
  /** Статус из дерева папок; у тихого чата его нет. */
  status: ChatStatus | null;
  /** Что с чатом сейчас: причина статуса или итог. */
  summary: string;
  progress: number;
  /** «ML-курсовая · v3 · 21.10 · 1,1M · 96 ₽». */
  meta: string;
  /** Ждёт решения человека: HILT, вопрос агента или ошибка. */
  needsYou: boolean;
};

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Чаты графа с именем, папкой и статусом из дерева папок. */
export function describeGraphChats(
  chats: GraphChat[],
  tree: FolderTree
): GraphChatRow[] {
  const entries = new Map(listChats(tree).map((chat) => [chat.id, chat]));
  return chats.flatMap((chat) => {
    const entry = entries.get(chat.chatId);
    if (!entry) return [];
    const status = entry.status ?? null;
    const summary = status
      ? capitalize(entry.statusReason ?? chatStatusLabel(status))
      : chat.outcome;
    const meta = [
      findTopFolder(tree, chat.chatId)?.name ?? "без папки",
      `v${chat.version}`,
      entry.lastActivityAt && formatDayMonth(entry.lastActivityAt),
      formatTokens(chat.tokens),
      formatCost(chat.costRub),
    ]
      .filter(Boolean)
      .join(" · ");
    return [
      {
        chatId: chat.chatId,
        name: entry.name,
        status,
        summary,
        progress: chat.progress,
        meta,
        needsYou: status === "waiting" || status === "error",
      },
    ];
  });
}
