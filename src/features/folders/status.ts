import type { ChatEntry, ChatStatus, Folder } from "@/features/folders/model";
import { listFolderChats } from "@/features/folders/tree";

const STATUS_LABEL: Record<ChatStatus, string> = {
  running: "Работает",
  unread: "Новый ответ",
  waiting: "Ждёт вас",
  error: "Ошибка",
};

export function chatStatusLabel(status: ChatStatus): string {
  return STATUS_LABEL[status];
}

/** Подпись значка в строке сайдбара: «Новое», без причины ожидания. */
export function sidebarStatusLabel(status: ChatStatus): string {
  if (status === "unread") return "Новое";
  return STATUS_LABEL[status];
}

export type StatusBadge = {
  chatId: string;
  status: ChatStatus;
  tooltip: string;
};

/**
 * Значок статуса чата с подсказкой: статус, для свёрнутой папки ещё и имя
 * чата, и причина, если она есть. У тихого чата значка нет.
 */
export function toStatusBadge(
  chat: ChatEntry,
  { withChatName = false } = {}
): StatusBadge | null {
  if (!chat.status) return null;
  const label = withChatName
    ? `${STATUS_LABEL[chat.status]} в чате «${chat.name}»`
    : STATUS_LABEL[chat.status];
  return {
    chatId: chat.id,
    status: chat.status,
    tooltip: chat.statusReason ? `${label}: ${chat.statusReason}` : label,
  };
}

const VISIBLE_STATUSES = 2;

function activityTime(chat: ChatEntry): number {
  return chat.lastActivityAt
    ? Date.parse(chat.lastActivityAt)
    : Number.NEGATIVE_INFINITY;
}

/**
 * Статусы свёрнутой папки: два самых свежих видны значками, остальные
 * сворачиваются в «+N», подсказка называет конкретные чаты.
 */
export function summarizeFolderStatuses(folder: Folder): {
  visible: StatusBadge[];
  hidden: StatusBadge[];
} {
  const badges = listFolderChats(folder)
    .toSorted((a, b) => activityTime(b) - activityTime(a))
    .flatMap((chat) => toStatusBadge(chat, { withChatName: true }) ?? []);
  return {
    visible: badges.slice(0, VISIBLE_STATUSES),
    hidden: badges.slice(VISIBLE_STATUSES),
  };
}
