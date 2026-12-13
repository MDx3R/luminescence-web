import type {
  CommentMessageItem,
  CommentPinStatus,
  DocumentCommentThread,
  DocumentRecord,
  DocumentSummary,
} from "./types";

/** Добавляет новую ветку комментария к документу. */
export function addCommentThread(
  doc: DocumentRecord,
  thread: DocumentCommentThread
): DocumentRecord {
  return {
    ...doc,
    comments: [...doc.comments, thread],
  };
}

/** Добавляет ответ в существующую ветку комментария. */
export function replyToCommentThread(
  doc: DocumentRecord,
  threadId: string,
  message: CommentMessageItem,
  nextStatus?: CommentPinStatus
): DocumentRecord {
  return {
    ...doc,
    comments: doc.comments.map((thread) =>
      thread.id === threadId
        ? {
            ...thread,
            status: nextStatus ?? thread.status,
            messages: [...thread.messages, message],
          }
        : thread
    ),
  };
}

/** Отмечает ветку комментария решённой. */
export function resolveCommentThread(
  doc: DocumentRecord,
  threadId: string
): DocumentRecord {
  return {
    ...doc,
    comments: doc.comments.map((thread) =>
      thread.id === threadId
        ? { ...thread, resolved: true, status: "default" }
        : thread
    ),
  };
}

/** Переводит ветку комментария в состояние «агент работает» или «есть непрочитанный ответ». */
export function setCommentThreadStatus(
  doc: DocumentRecord,
  threadId: string,
  status: CommentPinStatus
): DocumentRecord {
  return {
    ...doc,
    comments: doc.comments.map((thread) =>
      thread.id === threadId ? { ...thread, status } : thread
    ),
  };
}

/** Собирает сводку DocumentSummary из полного DocumentRecord. */
export function toDocumentSummary(doc: DocumentRecord): DocumentSummary {
  return {
    id: doc.id,
    folderId: doc.folderId,
    title: doc.title,
    path: doc.path,
    updatedAt: doc.updatedAt,
    pendingEditsCount: doc.edits.filter((e) => e.status === "pending").length,
    unreadCommentsCount: doc.comments.filter(
      (c) => !c.resolved && c.status === "unread"
    ).length,
  };
}
