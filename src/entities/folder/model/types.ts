import type { TileTone } from "@/shared/ui/tile";

/**
 * Статус чата/папки в `trailing`-слоте строки.
 * Инвариант DS: `StatusIndicator` всегда рендерится в `trailing` и никогда не
 * заменяет ведущую иконку или плитку сущности.
 */
export type FolderChatStatus = "running" | "unread" | "waiting" | "error";

/** Допустимые тона плитки папки (`Tile size="md"`). */
export type FolderTone = Extract<
  TileTone,
  | "accent"
  | "wait"
  | "success"
  | "info"
  | "folder"
  | "teal"
  | "amber"
  | "rose"
  | "slate"
>;

/** Документ внутри папки. */
export interface DocumentEntry {
  kind: "document";
  id: string;
  name: string;
  updatedAt: string;
}

/** Чат внутри папки или в корне («Без папки»). */
export interface ChatEntry {
  kind: "chat";
  id: string;
  name: string;
  status?: FolderChatStatus;
  statusReason?: string;
  startedFromGraph?: boolean;
  lastActivityAt: string;
}

/** Узел папки в дереве (может содержать вложенные папки, чаты и документы). */
export interface FolderNode {
  kind: "folder";
  id: string;
  name: string;
  initials?: string;
  tone?: FolderTone;
  pinned?: boolean;
  entries: FolderEntry[];
}

export type FolderEntry = FolderNode | ChatEntry | DocumentEntry;

/** Корневое дерево папок и свободных чатов («Без папки»). */
export interface FolderTree {
  folders: FolderNode[];
  looseChats: ChatEntry[];
}

/**
 * Настройки папки.
 * Ссылается на сущности других слайсов строго по внешним ID (`kbIds`, `sourceIds`, `agentId`).
 * Переключатель автодополнения (`autocompleteEnabled`) живёт только в настройках папки.
 */
export interface FolderSettings {
  folderId: string;
  /** Идентификаторы подключённых баз знаний. */
  kbIds: string[];
  /** Идентификаторы точечно подключённых источников. */
  sourceIds: string[];
  /** Идентификатор агента-оркестратора папки. */
  agentId: string;
  /** Автодополнение в редакторе документов этой папки (живёт только здесь). */
  autocompleteEnabled: boolean;
}

/** Результат обратимой операции над деревом папок со снимком для «Отменить». */
export interface FolderMutationUndoResult<TItem = undefined> {
  tree: FolderTree;
  undoTree: FolderTree;
  item: TItem;
}
