import type { TileTone } from "@/shared/ui/tile";

/** Узел JSON-представления документа TipTap / ProseMirror. */
export interface TipTapMark {
  type: string;
  attrs?: Record<string, string | number | boolean | null>;
}

export interface TipTapNode {
  type: string;
  attrs?: Record<string, string | number | boolean | null>;
  text?: string;
  marks?: TipTapMark[];
  content?: TipTapNode[];
}

export interface TipTapDocument {
  type: "doc";
  content: TipTapNode[];
}

/** Элемент оглавления (TOC), извлечённый из заголовков H1–H3. */
export interface TocEntry {
  id: string;
  level: 1 | 2 | 3;
  text: string;
}

/** Состояние пина комментария на полях документа (монохромные пины 97e716f). */
export type CommentPinStatus =
  "default" | "unread" | "working" | "agent-mention";

export interface CommentMessageItem {
  id: string;
  author: string;
  authorInitial: string;
  authorTone: TileTone;
  time: string;
  mention?: string;
  text: string;
  working?: boolean;
}

export interface DocumentCommentThread {
  id: string;
  quote: string;
  anchorFrom: number;
  anchorTo: number;
  status: CommentPinStatus;
  resolved: boolean;
  agent?: {
    agentId: string;
    name: string;
    initial: string;
    tone: TileTone;
    task?: string;
  };
  messages: CommentMessageItem[];
}

/** Статус отдельной предложенной правки агента в документе. */
export type EditSuggestionStatus = "pending" | "accepted" | "rejected";

export interface DocumentEditSuggestion {
  id: string;
  deleted: string;
  inserted: string;
  /** Префикс внутри ячейки или абзаца перед правкой. */
  prefix?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  status: EditSuggestionStatus;
}

/** Файл, участвующий в многофайловом ревью правок (ReviewIsland). */
export interface FileReviewEntry {
  documentId: string;
  name: string;
  path: string;
  edits: DocumentEditSuggestion[];
}

export interface ReviewUndoEntry {
  documentId: string;
  previousStatuses: Record<string, EditSuggestionStatus>;
  previousCurrentEditId: string | null;
}

/** Состояние машины ревью правок по одному или нескольким файлам. */
export interface MultiFileReviewState {
  activeDocumentId: string;
  currentEditId: string | null;
  cleanView: boolean;
  files: FileReviewEntry[];
  undoStack: ReviewUndoEntry[];
}

export interface DocumentCitationRef {
  index: number;
  sourceId: string;
  title: string;
  location: string;
}

/** Полная запись документа в TanStack Query. */
export interface DocumentRecord {
  id: string;
  folderId: string;
  /** Внешний ID привязанного чата папки (без импорта entities/chat). */
  chatId?: string;
  title: string;
  path: string;
  updatedAt: string;
  markdown: string;
  tiptap: TipTapDocument;
  citations: DocumentCitationRef[];
  comments: DocumentCommentThread[];
  edits: DocumentEditSuggestion[];
}

/** Сводка документа для списков (сайдбар, папка). */
export interface DocumentSummary {
  id: string;
  folderId: string;
  title: string;
  path: string;
  updatedAt: string;
  pendingEditsCount: number;
  unreadCommentsCount: number;
}
