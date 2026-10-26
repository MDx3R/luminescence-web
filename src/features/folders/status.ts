import type { ChatEntry, ChatStatus, Folder } from "@/features/folders/model";
import { listFolderChats } from "@/features/folders/tree";

const STATUS_LABEL: Record<ChatStatus, string> = {
  running: "Работает",
  unread: "Новый ответ",
  waiting: "Ждёт вас",
  paused: "Пауза",
  error: "Ошибка",
};

export type StatusBadge = {
  chatId: string;
  status: ChatStatus;
  tooltip: string;
};

/** Подсказка у значка чата: статус и, если есть, причина. */
export function chatStatusTooltip(chat: ChatEntry): string {
  if (!chat.status) return "";
  const label = STATUS_LABEL[chat.status];
  return chat.statusReason ? `${label}: ${chat.statusReason}` : label;
}

const VISIBLE_STATUSES = 2;

/**
 * Статусы свёрнутой папки: два самых свежих видны значками, остальные
 * сворачиваются в «+N», подсказка называет конкретные чаты.
 */
export function summarizeFolderStatuses(folder: Folder): {
  visible: StatusBadge[];
  hidden: StatusBadge[];
} {
  const badges = listFolderChats(folder)
    .filter(
      (chat): chat is ChatEntry & { status: ChatStatus } =>
        chat.status !== undefined
    )
    .sort(
      (a, b) =>
        (a.minutesAgo ?? Number.POSITIVE_INFINITY) -
        (b.minutesAgo ?? Number.POSITIVE_INFINITY)
    )
    .map((chat) => ({
      chatId: chat.id,
      status: chat.status,
      tooltip: `${STATUS_LABEL[chat.status]} в чате «${chat.name}»${
        chat.statusReason ? `: ${chat.statusReason}` : ""
      }`,
    }));
  return {
    visible: badges.slice(0, VISIBLE_STATUSES),
    hidden: badges.slice(VISIBLE_STATUSES),
  };
}
