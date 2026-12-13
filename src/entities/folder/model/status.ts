import type { ChatEntry, FolderChatStatus, FolderNode } from "./types";

const STATUS_LABELS: Record<FolderChatStatus, string> = {
  running: "Работает",
  unread: "Новое",
  waiting: "Ждёт вас",
  error: "Ошибка",
};

/** Приоритет агрегации статусов папки: сначала требующие внимания, затем активные и непрочитанные. */
const STATUS_PRIORITY: Record<FolderChatStatus, number> = {
  error: 4,
  waiting: 3,
  running: 2,
  unread: 1,
};

/** Доступная подпись для `StatusIndicator` в `trailing`-слоте строки. */
export function statusLabelFor(status: FolderChatStatus): string {
  return STATUS_LABELS[status];
}

function collectChatsRecursive(folder: FolderNode): ChatEntry[] {
  const chats: ChatEntry[] = [];
  for (const entry of folder.entries) {
    if (entry.kind === "chat") {
      chats.push(entry);
    } else if (entry.kind === "folder") {
      chats.push(...collectChatsRecursive(entry));
    }
  }
  return chats;
}

/**
 * Вычисляет агрегированный статус папки для `trailing`-слота `StatusIndicator`.
 * Инвариант DS: статус никогда не заменяет ведущую плитку/иконку папки.
 */
export function folderAggregateStatus(
  folder: FolderNode
): FolderChatStatus | undefined {
  let highest: FolderChatStatus | undefined;
  let highestRank = 0;

  for (const chat of collectChatsRecursive(folder)) {
    if (!chat.status) continue;
    const rank = STATUS_PRIORITY[chat.status];
    if (rank > highestRank) {
      highest = chat.status;
      highestRank = rank;
    }
  }

  return highest;
}

/** Возвращает количество чатов в папке, ожидающих ответа пользователя (`waiting`). */
export function countWaitingChats(folder: FolderNode): number {
  return collectChatsRecursive(folder).filter(
    (chat) => chat.status === "waiting"
  ).length;
}

/** Проверяет, есть ли в папке непрочитанные чаты (`unread`). */
export function hasUnreadInFolder(folder: FolderNode): boolean {
  return collectChatsRecursive(folder).some((chat) => chat.status === "unread");
}
