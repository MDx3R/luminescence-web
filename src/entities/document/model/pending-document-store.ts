import { create } from "zustand";

const PENDING_DOC_PREFIX = "doc-pending-";
const PENDING_DOC_RE = /^doc-pending-\d+$/;

let pendingDocSeq = 0;

/** Выделяет временный ID для мгновенного создания и открытия документа. */
export function allocatePendingDocumentId(): string {
  pendingDocSeq += 1;
  const id = `${PENDING_DOC_PREFIX}${pendingDocSeq}`;
  usePendingDocumentStore.getState().setLatestPendingDocId(id);
  return id;
}

/** Проверяет, является ли ID временным оптимистичным ID документа. */
export function isPendingDocumentId(docId: string): boolean {
  return PENDING_DOC_RE.test(docId);
}

interface PendingDocumentStoreState {
  resolvedIds: Record<string, string>;
  latestPendingDocId: string | null;
  setLatestPendingDocId: (docId: string | null) => void;
  resolveDocumentId: (tempId: string, serverDocId: string) => void;
  reset: () => void;
}

/** Связывает временный `/documents/doc-pending-N` с серверным UUID без перемонтирования редактора. */
export const usePendingDocumentStore = create<PendingDocumentStoreState>()(
  (set) => ({
    resolvedIds: {},
    latestPendingDocId: null,
    setLatestPendingDocId: (docId) => set({ latestPendingDocId: docId }),
    resolveDocumentId: (tempId, serverDocId) =>
      set((state) => ({
        resolvedIds: {
          ...state.resolvedIds,
          [tempId]: serverDocId,
        },
        latestPendingDocId:
          state.latestPendingDocId === tempId
            ? serverDocId
            : state.latestPendingDocId,
      })),
    reset: () => set({ resolvedIds: {}, latestPendingDocId: null }),
  })
);
