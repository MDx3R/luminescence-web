/** Откуда источник попал в библиотеку. */
export type SourceKind = "file" | "link" | "chat" | "folder-document";

/** База знаний есть только в колонке источников документа. */
export type KnowledgeBase = {
  id: string;
  name: string;
};

/** Источник библиотеки: каждое сохранение создаёт новую версию. */
export type Source = {
  id: string;
  name: string;
  kind: SourceKind;
  /**
   * Формат файла, сайт ссылки или папка документа: «PDF», «kpfu.ru»,
   * «ML-курсовая». У сохранённого из чата не указывается.
   */
  origin?: string;
  /** Короткий код плитки файла или ссылки в списке («PDF», «DOC», «CSV»). */
  ext?: string;
  /** Строка метаданных под заголовком источника. */
  meta?: string;
  /** Состояние индексации или чтения файла. */
  status?: "indexing" | "error";
  version: number;
  tags: string[];
  /** Папки, к которым подключён источник; пусто — только в библиотеке. */
  folderIds: string[];
};

/**
 * Область знаний: сохранённый фильтр по тегам. Агент ищет только по
 * источникам своей области.
 */
export type KnowledgeScope = {
  id: string;
  name: string;
  /** Цвет маркера области в списке зон. */
  color?: string;
  /** Источник входит в область, если у него есть любой из этих тегов… */
  anyOf: string[];
  /** …и нет ни одного из этих. */
  exclude: string[];
};

/**
 * Где ассистент ищет источники: вся библиотека или выбранные области, теги
 * и документы. Так настраиваются чат и папка.
 */
export type SourceSelection = {
  mode: "library" | "custom";
  /** Выбор хранится и в режиме «Вся библиотека», чтобы к нему вернуться. */
  scopeIds: string[];
  tags: string[];
  sourceIds: string[];
};
