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
  /** Версия графа, с которой начат чат. */
  version: number;
  /** Папка верхнего уровня; null — чат вне папок. */
  folder: { id: string; name: string } | null;
  lastActivityAt: string | null;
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
    const top = findTopFolder(tree, chat.chatId);
    const folder = top ? { id: top.id, name: top.name } : null;
    const meta = [
      folder?.name ?? "без папки",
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
        version: chat.version,
        folder,
        lastActivityAt: entry.lastActivityAt ?? null,
      },
    ];
  });
}

export type GraphChatPeriod = "all" | "week" | "month";

const PERIOD_DAYS: Record<Exclude<GraphChatPeriod, "all">, number> = {
  week: 7,
  month: 30,
};

export function isGraphChatPeriod(value: unknown): value is GraphChatPeriod {
  return value === "all" || Object.hasOwn(PERIOD_DAYS, String(value));
}

/** Значение фильтра «Без папки»: у папок такого id нет. */
export const NO_FOLDER = "no-folder";

/** Фильтр из меню: версия, папка и давность; null — любые. */
export type GraphChatFilter = {
  version: number | null;
  /** id папки верхнего уровня или NO_FOLDER. */
  folder: string | null;
  period: GraphChatPeriod;
};

export const EMPTY_CHAT_FILTER: GraphChatFilter = {
  version: null,
  folder: null,
  period: "all",
};

export function isChatFilterActive(filter: GraphChatFilter): boolean {
  return (
    filter.version !== null || filter.folder !== null || filter.period !== "all"
  );
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function filterGraphChats(
  rows: GraphChatRow[],
  filter: GraphChatFilter,
  now: string
): GraphChatRow[] {
  const since =
    filter.period === "all"
      ? null
      : Date.parse(now) - PERIOD_DAYS[filter.period] * DAY_MS;
  return rows.filter(
    (row) =>
      (filter.version === null || row.version === filter.version) &&
      (filter.folder === null ||
        (row.folder?.id ?? NO_FOLDER) === filter.folder) &&
      (since === null ||
        (row.lastActivityAt !== null &&
          Date.parse(row.lastActivityAt) >= since))
  );
}
