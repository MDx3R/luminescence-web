import type { CitedSource } from "@/features/chats/model";

/** Что инлайн-редактор умеет делать с выделенным фрагментом. */
export type InlineActionId =
  | "rephrase"
  | "shorten"
  | "expand"
  | "academic"
  | "simpler"
  | "translate"
  | "cite";

/**
 * Демо-ответы ИИ для фрагмента из макета. Для остального текста варианты
 * собираются по шаблону.
 */
export type InlineEditDemo = {
  fragment: string;
  variants: Record<InlineActionId, string[]>;
  /** Ответ на свой запрос в поле над действиями. */
  custom: string;
  /** Откуда «Подобрать источник» берёт ссылку. */
  citeFrom: string;
};

/** Правка агента внутри абзаца: старый фрагмент и предложенная замена. */
export type AgentChange = {
  id: string;
  deleted: string;
  inserted: string;
};

/** Другой файл с правками: на экране главы только пункт островка. */
export type OtherReviewFile = {
  name: string;
  pending: number;
};

/** Текст, открытый в редакторе: документ папки или источник. */
export type DocumentText = {
  markdown: string;
  /** Источники ссылок [n] по номеру: первый — [1]. */
  citations: CitedSource[];
  inlineDemo?: InlineEditDemo;
  /** Серый текст автодополнения в конце последнего абзаца. */
  completion?: string;
  /** Правки агента, которые ждут решения прямо в тексте. */
  agentChanges?: AgentChange[];
  /** Файлы с правками, кроме открытого: список в островке. */
  otherReviewFiles?: OtherReviewFile[];
};

/** Документ папки: сохраняется сам, версий нет. */
export type FolderDocumentText = DocumentText & { documentId: string };

export type SourceVersion = {
  number: number;
  note: string;
  /** Когда сохранена, ISO 8601. */
  savedAt: string;
};

/**
 * Правка источника из чата: уже в тексте и подсвечена, но в версию попадёт
 * только после «Сохранить». Блоки считаются от заголовка.
 */
export type PendingChatEdit = {
  /** Изменение в ответе чата, которое внесло правку. */
  editId: string;
  chatTitle: string;
  heading: string;
  blockCount: number;
};

/** Текст источника: сохраняется вручную, каждое сохранение — версия. */
export type SourceText = DocumentText & {
  sourceId: string;
  /** Откуда взят текст: «Текст распознан из файла PDF…». */
  note?: string;
  /** Чат, из которого сохранён источник. */
  savedFromChatId?: string;
  /** Области знаний, которые ИИ предлагает по содержанию. */
  suggestedScopeIds: string[];
  /** Последняя версия первой. */
  versions: SourceVersion[];
  pendingEdit?: PendingChatEdit;
};
