/** Тип источника в библиотеке (модель 3 зон: Базы знаний, Теги, Все источники). */
export type SourceKind = "file" | "link" | "chat" | "folder-document";

/** Расширение / формат источника для плитки. */
export type SourceExt =
  "PDF" | "DOC" | "MD" | "XLS" | "CSV" | "PPT" | "arX" | "WEB";

/** Состояние индексации источника. */
export type SourceStatus = "ready" | "indexing" | "error";

/** Частота перепроверки для ссылок. */
export type SourceWatchFrequency = "manual" | "day" | "week" | "month";

/** Распознанный раздел текста источника для предпросмотра и оглавления. */
export interface SourceSection {
  id: string;
  heading: string;
  body: string;
}

/** Снимок версии источника. */
export interface SourceVersion {
  id: string;
  label: string;
  createdAt: string;
  summary: string;
  customName?: string;
}

/**
 * База знаний: многие-ко-многим с источниками без дублирования файлов.
 * Может подключаться к папкам по `folderIds`.
 */
export interface KnowledgeBase {
  id: string;
  name: string;
  description?: string;
  folderIds: string[];
  createdAt: string;
  updatedAt: string;
}

/** Плоский тег-метаданные и фильтр на источниках (`#тег`). */
export interface SourceTag {
  id: string;
  name: string;
}

/** Источник в библиотеке знаний. */
export interface Source {
  id: string;
  name: string;
  kind: SourceKind;
  ext?: SourceExt;
  origin?: string;
  size?: string;
  meta: string;
  status: SourceStatus;
  indexProgress?: number;
  version: number;
  versions?: SourceVersion[];
  watchFrequency?: SourceWatchFrequency;
  /** Идентификаторы баз знаний (многие-ко-многим, без копирования файла). */
  kbIds: string[];
  /** Плоские теги источника без ведущего `#`. */
  tags: string[];
  previewText: string;
  sections: SourceSection[];
  /** Флаг несохранённого/только что загруженного черновика источника. */
  unsaved?: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Единый снимок 3-зонной библиотеки источников. */
export interface SourceLibrarySnapshot {
  knowledgeBases: KnowledgeBase[];
  tags: SourceTag[];
  sources: Source[];
}

/** Выбор источников для папки или чата (без legacy-«Областей»). */
export interface SourceSelection {
  mode: "library" | "custom";
  kbIds: string[];
  sourceIds: string[];
  activeTag: string | null;
}

/** Результат обратимой операции над библиотекой со снимком для «Отменить». */
export interface SourceMutationUndoResult<TItem = undefined> {
  snapshot: SourceLibrarySnapshot;
  undoSnapshot: SourceLibrarySnapshot;
  item: TItem;
}
