import type { SourceSelection } from "@/features/sources/model";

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
  /** Время последнего события в чате, ISO 8601; у нового чата его нет. */
  lastActivityAt?: string;
  status?: ChatStatus;
  /** Пояснение к статусу для подсказки. */
  statusReason?: string;
};

export type DocumentEntry = {
  kind: "document";
  id: string;
  name: string;
  /** Когда документ меняли, ISO 8601. Без даты он не попадает в «Недавнее». */
  updatedAt?: string;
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

/** Настройки папки: наследуются всеми её чатами, где не выбраны свои. */
export type FolderSettings = {
  folderId: string;
  /** Ассистент папки. */
  presetId: string;
  sources: SourceSelection;
};
