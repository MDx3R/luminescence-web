import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it } from "vitest";

import {
  documentKeys,
  type DocumentRecord,
  type FileReviewEntry,
  getReviewFlowMode,
} from "@/entities/document";

import {
  applyAllFilesDecision,
  countPendingFiles,
  countTotalPendingEdits,
  formatEditsCountLabel,
  formatFilesCountLabel,
  syncReviewToDocumentCache,
} from "./review-helpers";
import { useReviewEditsStore } from "./store";

const SAMPLE_FILES: FileReviewEntry[] = [
  {
    documentId: "chapter-1",
    name: "Глава 1",
    path: "Главы/Глава 1.md",
    edits: [
      {
        id: "e1",
        deleted: "старый текст 1",
        inserted: "новый текст 1",
        status: "pending",
      },
      {
        id: "e2",
        deleted: "старый текст 2",
        inserted: "новый текст 2",
        status: "pending",
      },
    ],
  },
  {
    documentId: "chapter-2",
    name: "Глава 2",
    path: "Главы/Глава 2.md",
    edits: [
      {
        id: "e3",
        deleted: "старый вывод",
        inserted: "уточнённый вывод",
        status: "pending",
      },
    ],
  },
];

describe("review-edits helpers", () => {
  it("formats Russian plurals for files and edits", () => {
    expect(formatFilesCountLabel(1)).toBe("1 файл");
    expect(formatFilesCountLabel(2)).toBe("2 файла");
    expect(formatFilesCountLabel(5)).toBe("5 файлов");

    expect(formatEditsCountLabel(1)).toBe("1 правка");
    expect(formatEditsCountLabel(3)).toBe("3 правки");
    expect(formatEditsCountLabel(6)).toBe("6 правок");
  });

  it("applies bulk decision across all files", () => {
    useReviewEditsStore.getState().initReview(SAMPLE_FILES, "chapter-1");
    const initial = useReviewEditsStore.getState().review;
    expect(initial).not.toBeNull();
    if (!initial) return;

    expect(countPendingFiles(initial)).toBe(2);
    expect(countTotalPendingEdits(initial)).toBe(3);

    const accepted = applyAllFilesDecision(initial, "accepted");
    expect(countPendingFiles(accepted)).toBe(0);
    expect(countTotalPendingEdits(accepted)).toBe(0);
    expect(getReviewFlowMode(accepted)).toBe("all-done");
  });
});

describe("useReviewEditsStore", () => {
  beforeEach(() => {
    useReviewEditsStore.getState().clearReview();
    useReviewEditsStore.getState().initReview(SAMPLE_FILES, "chapter-1");
  });

  it("navigates edits, toggles clean view, and undoes single edit decisions", () => {
    const store = useReviewEditsStore.getState();

    expect(useReviewEditsStore.getState().review?.currentEditId).toBe("e1");
    store.nextEdit();
    expect(useReviewEditsStore.getState().review?.currentEditId).toBe("e2");
    store.prevEdit();
    expect(useReviewEditsStore.getState().review?.currentEditId).toBe("e1");

    store.toggleClean();
    expect(useReviewEditsStore.getState().review?.cleanView).toBe(true);

    store.acceptOne("e1");
    expect(
      useReviewEditsStore.getState().review?.files[0]?.edits[0]?.status
    ).toBe("accepted");
    expect(useReviewEditsStore.getState().review?.currentEditId).toBe("e2");

    store.undoLast();
    expect(
      useReviewEditsStore.getState().review?.files[0]?.edits[0]?.status
    ).toBe("pending");
    expect(useReviewEditsStore.getState().review?.currentEditId).toBe("e1");
  });

  it("handles acceptInActiveFile and advances to next pending file", () => {
    const store = useReviewEditsStore.getState();

    store.acceptInActiveFile();
    const afterFile = useReviewEditsStore.getState().review;
    expect(afterFile).not.toBeNull();
    if (!afterFile) return;
    expect(getReviewFlowMode(afterFile)).toBe("file-checked");

    store.nextPendingFile();
    expect(useReviewEditsStore.getState().review?.activeDocumentId).toBe(
      "chapter-2"
    );
    expect(useReviewEditsStore.getState().review?.currentEditId).toBe("e3");
  });

  it("accepts or rejects all files and restores exact pre-decision snapshot on undo", () => {
    const store = useReviewEditsStore.getState();
    // Принимаем одну правку до пакетного решения, чтобы проверить точность снимка.
    store.acceptOne("e1");

    const result = store.rejectAllFiles();
    expect(result).not.toBeNull();
    if (!result) return;

    const afterReject = useReviewEditsStore.getState().review;
    expect(afterReject?.files[0]?.edits[0]?.status).toBe("accepted");
    expect(afterReject?.files[0]?.edits[1]?.status).toBe("rejected");
    expect(afterReject?.files[1]?.edits[0]?.status).toBe("rejected");

    store.restoreSnapshot(result.previous);
    const restored = useReviewEditsStore.getState().review;
    expect(restored?.files[0]?.edits[0]?.status).toBe("accepted");
    expect(restored?.files[0]?.edits[1]?.status).toBe("pending");
    expect(restored?.files[1]?.edits[0]?.status).toBe("pending");
    expect(restored?.currentEditId).toBe("e2");
  });

  it("preserves undoStack across TanStack Query cache sync and restores cached edits on undo", () => {
    const queryClient = new QueryClient();
    const initialDoc: DocumentRecord = {
      id: "chapter-1",
      folderId: "folder-1",
      title: "Глава 1",
      path: "Главы/Глава 1.md",
      updatedAt: "2026-04-12T10:00:00.000Z",
      markdown: "# Глава 1",
      tiptap: { type: "doc", content: [] },
      citations: [],
      comments: [],
      edits: SAMPLE_FILES[0]?.edits.map((e) => ({ ...e })) ?? [],
    };
    queryClient.setQueryData(documentKeys.detail("chapter-1"), initialDoc);

    const store = useReviewEditsStore.getState();
    const afterAccept = store.acceptOne("e1");
    expect(afterAccept).not.toBeNull();
    if (!afterAccept) return;

    syncReviewToDocumentCache(queryClient, afterAccept.files);
    const cachedAfterAccept = queryClient.getQueryData<DocumentRecord>(
      documentKeys.detail("chapter-1")
    );
    expect(cachedAfterAccept?.edits[0]?.status).toBe("accepted");
    expect(useReviewEditsStore.getState().review?.undoStack).toHaveLength(1);

    const reverted = store.undoLast();
    expect(reverted).not.toBeNull();
    if (!reverted) return;

    syncReviewToDocumentCache(queryClient, reverted.files);
    const cachedAfterUndo = queryClient.getQueryData<DocumentRecord>(
      documentKeys.detail("chapter-1")
    );
    expect(cachedAfterUndo?.edits[0]?.status).toBe("pending");
    expect(useReviewEditsStore.getState().review?.currentEditId).toBe("e1");
  });
});
