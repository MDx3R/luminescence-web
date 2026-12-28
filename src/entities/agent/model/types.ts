import type { AgentIcon } from "./avatar";
import type { PermissionPolicy } from "./permissions";

/** Запись в памяти агента (глобальной или локальной для конкретной папки). */
export type AgentMemoryEntry = {
  id: string;
  text: string;
  createdAt: string;
};

/** Настройки модели, сохранённые в карточке агента. */
export type AgentModelSettings = {
  auto: boolean;
  modelId: string;
  depth: "flex" | "low" | "mid" | "high";
  history: "compress" | "window";
  temperature: number;
  topP: number;
  maxTokens: number;
  topK?: number;
  seed?: number | null;
  repetitionPenalty?: number;
};

/** Данные публикации агента в библиотеке. */
export type AgentPublication = {
  publishedAt: string;
  version: number;
  copiesCount: number;
  changelog?: string;
};

/**
 * Дифф обновления агента от автора из библиотеки (`AgentUpdate`).
 * Память, папки и чаты пользователя никогда не затрагиваются.
 */
export type AgentSourceUpdateDiff = {
  version: number;
  updatedAt: string;
  author: string;
  note: string;
  instruction?: {
    before: string;
    after: string;
    badge: string;
  };
  permissions?: {
    before: PermissionPolicy;
    after: PermissionPolicy;
  };
  model?: {
    before: AgentModelSettings;
    after: AgentModelSettings;
  };
  kbIds?: {
    added: readonly string[];
    removed: readonly string[];
  };
  description?: {
    before: string;
    after: string;
  };
};

/** Чекбоксы выборочного применения обновления из библиотеки. */
export type AgentUpdateSelection = {
  instruction: boolean;
  permissions: boolean;
  model: boolean;
  kbIds: boolean;
  description: boolean;
};

/**
 * Принадлежность агента:
 * - `global` — живёт в «Моих агентах», может быть подключён в папки как «Общий» (read-only настройки в папке, локальная память).
 * - `local` — локальный агент одной папки.
 */
export type AgentScope =
  | { kind: "global"; linkedFolderIds: readonly string[] }
  | { kind: "local"; folderId: string };

/** Полная модель агента (использует базы знаний `kbIds` и плоские теги `tags`). */
export type AgentRecord = {
  id: string;
  name: string;
  description: string;
  instruction: string;
  icon: AgentIcon;
  model: AgentModelSettings;
  permissions: PermissionPolicy;
  /** Привязанные базы знаний (IDs без cross-импорта сущности). */
  kbIds: readonly string[];
  /** Напрямую привязанные источники агента (`POST/DELETE /api/v1/agents/{id}/sources`). */
  sourceIds?: readonly string[];
  /** Плоские теги для фильтрации. */
  tags: readonly string[];
  scope: AgentScope;
  /** Собственная память агента (для глобального агента в «Моих агентах» или локального агента). */
  memory: readonly AgentMemoryEntry[];
  /** Локальная память общего агента внутри каждой подключённой папки. */
  folderMemory: Readonly<Record<string, readonly AgentMemoryEntry[]>>;
  createdAt: string;
  updatedAt: string;
  publication?: AgentPublication;
  /** Ссылка на оригинал в библиотеке, если агент был установлен оттуда. */
  librarySourceId?: string;
  /** Доступное обновление от автора оригинала в библиотеке. */
  pendingUpdate?: AgentSourceUpdateDiff;
  /** Скрыт из списка сайдбара «Мои агенты», но доступен по ссылкам папок, чатов и библиотеки. */
  hiddenInMyAgents?: boolean;
};

/** Карточка агента в каталоге библиотеки. */
export type LibraryAgentItem = {
  id: string;
  name: string;
  author: string;
  official: boolean;
  category: string;
  description: string;
  instruction: string;
  icon: AgentIcon;
  model: AgentModelSettings;
  permissions: PermissionPolicy;
  kbIds: readonly string[];
  tags: readonly string[];
  copiesCount: number;
  publishedAt: string;
  version: number;
  isOwn?: boolean;
  installedAgentId?: string;
  updateDiff?: AgentSourceUpdateDiff;
};
