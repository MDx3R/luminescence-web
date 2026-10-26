/** Откуда источник попал в библиотеку. */
export type SourceKind = "file" | "link" | "chat" | "folder-document";

/** Источник библиотеки: каждое сохранение создаёт новую версию. */
export type Source = {
  id: string;
  name: string;
  kind: SourceKind;
  /** Формат файла, сайт или место, откуда сохранён: «PDF», «kpfu.ru». */
  origin: string;
  version: number;
  tags: string[];
  /** Начало текста: по нему ищут и его показывают в выдаче поиска. */
  excerpt: string;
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
  /** Источник входит в область, если у него есть любой из этих тегов… */
  anyOf: string[];
  /** …и нет ни одного из этих. */
  exclude: string[];
};
