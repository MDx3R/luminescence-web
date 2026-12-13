import type {
  DocumentEditSuggestion,
  EditSuggestionStatus,
  FileReviewEntry,
  MultiFileReviewState,
  ReviewUndoEntry,
} from "./types";

export type ReviewIslandFlowMode = "reviewing" | "file-checked" | "all-done";

/** Возвращает все ожидающие решения правки файла. */
export function getPendingEdits(
  file: FileReviewEntry
): DocumentEditSuggestion[] {
  return file.edits.filter((edit) => edit.status === "pending");
}

/** Возвращает активный файл ревью. */
export function getActiveReviewFile(
  state: MultiFileReviewState
): FileReviewEntry | undefined {
  return state.files.find((f) => f.documentId === state.activeDocumentId);
}

/** Создаёт начальное состояние многофайлового ревью. */
export function createReviewState(
  files: readonly FileReviewEntry[],
  initialDocumentId?: string
): MultiFileReviewState {
  const cloned = files.map((file) => ({
    ...file,
    edits: file.edits.map((edit) => ({ ...edit })),
  }));
  const active =
    cloned.find((f) => f.documentId === initialDocumentId) ?? cloned[0];
  const firstPending = active ? getPendingEdits(active)[0] : undefined;

  return {
    activeDocumentId: active?.documentId ?? "",
    currentEditId: firstPending?.id ?? null,
    cleanView: false,
    files: cloned,
    undoStack: [],
  };
}

/** Определяет режим островка ревью: активный разбор, файл проверен или все файлы проверены. */
export function getReviewFlowMode(
  state: MultiFileReviewState
): ReviewIslandFlowMode {
  const active = getActiveReviewFile(state);
  if (active && getPendingEdits(active).length > 0) {
    return "reviewing";
  }
  const hasOtherPending = state.files.some(
    (f) =>
      f.documentId !== state.activeDocumentId && getPendingEdits(f).length > 0
  );
  return hasOtherPending ? "file-checked" : "all-done";
}

/** Позиция текущей правки в активном файле, например «1 из 3». */
export function getEditPositionLabel(state: MultiFileReviewState): string {
  const active = getActiveReviewFile(state);
  if (!active) return "";
  const pending = getPendingEdits(active);
  if (pending.length === 0) return "";
  const idx = pending.findIndex((e) => e.id === state.currentEditId);
  const pos = idx >= 0 ? idx + 1 : 1;
  return `${pos} из ${pending.length}`;
}

/** Подпись активного файла в островке, например «Глава 1 · 1 из 2». */
export function getFilePositionLabel(state: MultiFileReviewState): string {
  const idx = state.files.findIndex(
    (f) => f.documentId === state.activeDocumentId
  );
  if (idx < 0) return "";
  const active = state.files[idx];
  if (!active) return "";
  return `${active.name} · ${idx + 1} из ${state.files.length}`;
}

function captureUndo(
  file: FileReviewEntry,
  currentEditId: string | null
): ReviewUndoEntry {
  const previousStatuses: Record<string, EditSuggestionStatus> = {};
  for (const edit of file.edits) {
    previousStatuses[edit.id] = edit.status;
  }
  return {
    documentId: file.documentId,
    previousStatuses,
    previousCurrentEditId: currentEditId,
  };
}

function applyDecisionToEdit(
  state: MultiFileReviewState,
  editId: string,
  status: "accepted" | "rejected"
): MultiFileReviewState {
  const active = getActiveReviewFile(state);
  if (!active) return state;
  const target = active.edits.find((e) => e.id === editId);
  if (!target || target.status === status) return state;

  const undoEntry = captureUndo(active, state.currentEditId);
  const nextFiles = state.files.map((file) => {
    if (file.documentId !== active.documentId) return file;
    return {
      ...file,
      edits: file.edits.map((edit) =>
        edit.id === editId ? { ...edit, status } : edit
      ),
    };
  });

  const updatedActive = nextFiles.find(
    (f) => f.documentId === active.documentId
  );
  const remaining = updatedActive ? getPendingEdits(updatedActive) : [];

  return {
    ...state,
    files: nextFiles,
    currentEditId: remaining[0]?.id ?? null,
    undoStack: [...state.undoStack, undoEntry],
  };
}

/** Принимает одну правку в активном файле. */
export function acceptEdit(
  state: MultiFileReviewState,
  editId: string
): MultiFileReviewState {
  return applyDecisionToEdit(state, editId, "accepted");
}

/** Отклоняет одну правку в активном файле. */
export function rejectEdit(
  state: MultiFileReviewState,
  editId: string
): MultiFileReviewState {
  return applyDecisionToEdit(state, editId, "rejected");
}

function applyBulkInFile(
  state: MultiFileReviewState,
  status: "accepted" | "rejected"
): MultiFileReviewState {
  const active = getActiveReviewFile(state);
  if (!active || getPendingEdits(active).length === 0) return state;

  const undoEntry = captureUndo(active, state.currentEditId);
  const nextFiles = state.files.map((file) => {
    if (file.documentId !== active.documentId) return file;
    return {
      ...file,
      edits: file.edits.map((edit) =>
        edit.status === "pending" ? { ...edit, status } : edit
      ),
    };
  });

  return {
    ...state,
    files: nextFiles,
    currentEditId: null,
    undoStack: [...state.undoStack, undoEntry],
  };
}

/** «Принять в файле»: принимает все ожидающие правки активного файла. */
export function acceptAllInFile(
  state: MultiFileReviewState
): MultiFileReviewState {
  return applyBulkInFile(state, "accepted");
}

/** «Отклонить в файле»: отклоняет все ожидающие правки активного файла. */
export function rejectAllInFile(
  state: MultiFileReviewState
): MultiFileReviewState {
  return applyBulkInFile(state, "rejected");
}

/** Отменяет последнее решение (одиночное или пакетное по файлу). */
export function undoLastDecision(
  state: MultiFileReviewState
): MultiFileReviewState {
  const last = state.undoStack[state.undoStack.length - 1];
  if (!last) return state;

  const nextFiles = state.files.map((file) => {
    if (file.documentId !== last.documentId) return file;
    return {
      ...file,
      edits: file.edits.map((edit) => ({
        ...edit,
        status: last.previousStatuses[edit.id] ?? edit.status,
      })),
    };
  });

  return {
    ...state,
    activeDocumentId: last.documentId,
    currentEditId: last.previousCurrentEditId,
    files: nextFiles,
    undoStack: state.undoStack.slice(0, -1),
  };
}

/** Переходит к следующей ожидающей правке в активном файле (по кругу). */
export function selectNextEdit(
  state: MultiFileReviewState
): MultiFileReviewState {
  const active = getActiveReviewFile(state);
  if (!active) return state;
  const pending = getPendingEdits(active);
  if (pending.length === 0) return state;
  const idx = pending.findIndex((e) => e.id === state.currentEditId);
  const next = pending[(idx + 1) % pending.length];
  return next ? { ...state, currentEditId: next.id } : state;
}

/** Переходит к предыдущей ожидающей правке в активном файле (по кругу). */
export function selectPrevEdit(
  state: MultiFileReviewState
): MultiFileReviewState {
  const active = getActiveReviewFile(state);
  if (!active) return state;
  const pending = getPendingEdits(active);
  if (pending.length === 0) return state;
  const idx = pending.findIndex((e) => e.id === state.currentEditId);
  const prevIdx = idx <= 0 ? pending.length - 1 : idx - 1;
  const prev = pending[prevIdx];
  return prev ? { ...state, currentEditId: prev.id } : state;
}

/** Переключает режим «Показать без пометок» / «Показать с пометками». */
export function toggleCleanView(
  state: MultiFileReviewState
): MultiFileReviewState {
  return { ...state, cleanView: !state.cleanView };
}

/** Переключает активный файл ревью по documentId. */
export function switchReviewFile(
  state: MultiFileReviewState,
  documentId: string
): MultiFileReviewState {
  const target = state.files.find((f) => f.documentId === documentId);
  if (!target) return state;
  const firstPending = getPendingEdits(target)[0];
  return {
    ...state,
    activeDocumentId: target.documentId,
    currentEditId: firstPending?.id ?? null,
  };
}

/** Переходит к следующему файлу с неразобранными правками («Следующий файл»). */
export function goToNextPendingFile(
  state: MultiFileReviewState
): MultiFileReviewState {
  const currentIdx = state.files.findIndex(
    (f) => f.documentId === state.activeDocumentId
  );
  const total = state.files.length;
  for (let offset = 1; offset <= total; offset += 1) {
    const candidate = state.files[(currentIdx + offset) % total];
    if (candidate && getPendingEdits(candidate).length > 0) {
      return switchReviewFile(state, candidate.documentId);
    }
  }
  return state;
}
