import type { QueryClient } from "@tanstack/react-query";

import {
  documentKeys,
  type DocumentRecord,
  type DocumentSummary,
  type FileReviewEntry,
  getPendingEdits,
  type MultiFileReviewState,
  toDocumentSummary,
} from "@/entities/document";
import { formatCount } from "@/shared/lib/plural";

/** Глубокое клонирование состояния ревью для точного снимка «Отменить». */
export function cloneReviewState(
  state: MultiFileReviewState
): MultiFileReviewState {
  return {
    ...state,
    files: state.files.map((file) => ({
      ...file,
      edits: file.edits.map((edit) => ({ ...edit })),
    })),
    undoStack: state.undoStack.map((entry) => ({
      ...entry,
      previousStatuses: { ...entry.previousStatuses },
    })),
  };
}

/** Применяет решение («accepted» или «rejected») ко всем ожидающим правкам во всех файлах. */
export function applyAllFilesDecision(
  state: MultiFileReviewState,
  status: "accepted" | "rejected"
): MultiFileReviewState {
  const hasAnyPending = state.files.some(
    (file) => getPendingEdits(file).length > 0
  );
  if (!hasAnyPending) return state;

  return {
    ...state,
    currentEditId: null,
    files: state.files.map((file) => ({
      ...file,
      edits: file.edits.map((edit) =>
        edit.status === "pending" ? { ...edit, status } : edit
      ),
    })),
  };
}

/** Количество файлов, в которых остались неразобранные правки. */
export function countPendingFiles(state: MultiFileReviewState): number {
  return state.files.filter((file) => getPendingEdits(file).length > 0).length;
}

/** Общее количество неразобранных правок по всем файлам. */
export function countTotalPendingEdits(state: MultiFileReviewState): number {
  return state.files.reduce(
    (total, file) => total + getPendingEdits(file).length,
    0
  );
}

/** Русская подпись счётчика файлов: «1 файл», «2 файла», «5 файлов». */
export function formatFilesCountLabel(count: number): string {
  return formatCount(count, ["файл", "файла", "файлов"]);
}

/** Русская подпись счётчика правок: «1 правка», «2 правки», «5 правок». */
export function formatEditsCountLabel(count: number): string {
  return formatCount(count, ["правка", "правки", "правок"]);
}

/** Синхронизирует статусы правок из машины ревью обратно в кеш TanStack Query документов. */
export function syncReviewToDocumentCache(
  queryClient: QueryClient,
  files: readonly FileReviewEntry[]
): void {
  for (const file of files) {
    const updatedDoc = queryClient.setQueryData<DocumentRecord | null>(
      documentKeys.detail(file.documentId),
      (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          edits: file.edits.map((edit) => ({ ...edit })),
        };
      }
    );

    if (updatedDoc) {
      const summary = toDocumentSummary(updatedDoc);
      queryClient.setQueryData<DocumentSummary[]>(
        documentKeys.lists(),
        (list) =>
          list
            ? list.map((item) => (item.id === summary.id ? summary : item))
            : list
      );
      queryClient.setQueryData<DocumentSummary[]>(
        documentKeys.byFolder(updatedDoc.folderId),
        (list) =>
          list
            ? list.map((item) => (item.id === summary.id ? summary : item))
            : list
      );
    }
  }
}
