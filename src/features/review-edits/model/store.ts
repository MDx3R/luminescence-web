import { create } from "zustand";

import {
  acceptAllInFile,
  acceptEdit,
  createReviewState,
  type FileReviewEntry,
  goToNextPendingFile,
  type MultiFileReviewState,
  rejectAllInFile,
  rejectEdit,
  selectNextEdit,
  selectPrevEdit,
  switchReviewFile,
  toggleCleanView,
  undoLastDecision,
} from "@/entities/document";
import {
  applyAllFilesDecision,
  cloneReviewState,
} from "@/features/review-edits/model/review-helpers";

export interface AllFilesDecisionResult {
  previous: MultiFileReviewState;
  next: MultiFileReviewState;
}

export interface ReviewEditsState {
  review: MultiFileReviewState | null;
  fileMenuOpen: boolean;
  allFilesExpanded: boolean;
  initReview: (
    files: readonly FileReviewEntry[],
    initialDocumentId?: string
  ) => void;
  acceptOne: (editId: string) => MultiFileReviewState | null;
  rejectOne: (editId: string) => MultiFileReviewState | null;
  acceptInActiveFile: () => MultiFileReviewState | null;
  rejectInActiveFile: () => MultiFileReviewState | null;
  acceptAllFiles: () => AllFilesDecisionResult | null;
  rejectAllFiles: () => AllFilesDecisionResult | null;
  restoreSnapshot: (snapshot: MultiFileReviewState) => MultiFileReviewState;
  undoLast: () => MultiFileReviewState | null;
  nextEdit: () => void;
  prevEdit: () => void;
  selectEdit: (editId: string) => void;
  toggleClean: () => void;
  switchFile: (documentId: string) => void;
  nextPendingFile: () => void;
  setFileMenuOpen: (open: boolean) => void;
  toggleAllFilesExpanded: () => void;
  clearReview: () => void;
}

/** UI-состояние интерактивного ревью правок агента по одному или нескольким файлам. */
export const useReviewEditsStore = create<ReviewEditsState>()((set, get) => ({
  review: null,
  fileMenuOpen: false,
  allFilesExpanded: false,

  initReview: (files, initialDocumentId) => {
    set({
      review: createReviewState(files, initialDocumentId),
      fileMenuOpen: false,
    });
  },

  acceptOne: (editId) => {
    const current = get().review;
    if (!current) return null;
    const next = acceptEdit(current, editId);
    set({ review: next });
    return next;
  },

  rejectOne: (editId) => {
    const current = get().review;
    if (!current) return null;
    const next = rejectEdit(current, editId);
    set({ review: next });
    return next;
  },

  acceptInActiveFile: () => {
    const current = get().review;
    if (!current) return null;
    const next = acceptAllInFile(current);
    set({ review: next });
    return next;
  },

  rejectInActiveFile: () => {
    const current = get().review;
    if (!current) return null;
    const next = rejectAllInFile(current);
    set({ review: next });
    return next;
  },

  acceptAllFiles: () => {
    const current = get().review;
    if (!current) return null;
    const previous = cloneReviewState(current);
    const next = applyAllFilesDecision(current, "accepted");
    if (next === current) return null;
    set({ review: next, allFilesExpanded: false });
    return { previous, next };
  },

  rejectAllFiles: () => {
    const current = get().review;
    if (!current) return null;
    const previous = cloneReviewState(current);
    const next = applyAllFilesDecision(current, "rejected");
    if (next === current) return null;
    set({ review: next, allFilesExpanded: false });
    return { previous, next };
  },

  restoreSnapshot: (snapshot) => {
    const restored = cloneReviewState(snapshot);
    set({ review: restored });
    return restored;
  },

  undoLast: () => {
    const current = get().review;
    if (!current) return null;
    const next = undoLastDecision(current);
    set({ review: next });
    return next;
  },

  nextEdit: () => {
    const current = get().review;
    if (!current) return;
    set({ review: selectNextEdit(current) });
  },

  prevEdit: () => {
    const current = get().review;
    if (!current) return;
    set({ review: selectPrevEdit(current) });
  },

  selectEdit: (editId) => {
    const current = get().review;
    if (!current) return;
    set({ review: { ...current, currentEditId: editId } });
  },

  toggleClean: () => {
    const current = get().review;
    if (!current) return;
    set({ review: toggleCleanView(current) });
  },

  switchFile: (documentId) => {
    const current = get().review;
    if (!current) return;
    set({
      review: switchReviewFile(current, documentId),
      fileMenuOpen: false,
    });
  },

  nextPendingFile: () => {
    const current = get().review;
    if (!current) return;
    set({ review: goToNextPendingFile(current), fileMenuOpen: false });
  },

  setFileMenuOpen: (open) => set({ fileMenuOpen: open }),

  toggleAllFilesExpanded: () =>
    set((state) => ({ allFilesExpanded: !state.allFilesExpanded })),

  clearReview: () =>
    set({ review: null, fileMenuOpen: false, allFilesExpanded: false }),
}));
