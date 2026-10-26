/**
 * Статусы чатов в дереве: работает, новый ответ, ждёт вас (HILT или вопрос
 * агента), пауза, ошибка. Тихий чат статуса не имеет.
 */
export type ChatStatus = "running" | "unread" | "waiting" | "paused" | "error";

export type ChatEntry = {
  kind: "chat";
  id: string;
  name: string;
  /** Чат, начатый с графа, ведёт оркестратор. */
  startedFromGraph?: boolean;
  /** Подпись справа: время последнего сообщения. */
  meta?: string;
  status?: ChatStatus;
  /** Пояснение к статусу для подсказки. */
  statusReason?: string;
  /** Давность последнего события: по ней папка выбирает свежие статусы. */
  minutesAgo?: number;
};

export type DocumentEntry = {
  kind: "document";
  id: string;
  name: string;
};

export type Folder = {
  kind: "folder";
  id: string;
  name: string;
  entries: FolderEntry[];
};

export type FolderEntry = Folder | ChatEntry | DocumentEntry;

export type FolderTree = {
  folders: Folder[];
  /** Чаты без папки. */
  looseChats: ChatEntry[];
};
