import type { SourceSelection } from "@/features/sources/model";

/** Статусы чата в дереве: работает или новый ответ. Тихий чат статуса не имеет. */
export type ChatStatus = "running" | "unread";

export type ChatEntry = {
  kind: "chat";
  id: string;
  name: string;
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
