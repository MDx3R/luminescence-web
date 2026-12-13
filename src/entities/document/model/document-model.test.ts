import { describe, expect, it } from "vitest";

import { getNow } from "@/shared/lib/clock";

import {
  addCommentThread,
  replyToCommentThread,
  resolveCommentThread,
  setCommentThreadStatus,
  toDocumentSummary,
} from "./comments";
import {
  acceptAllInFile,
  acceptEdit,
  createReviewState,
  getActiveReviewFile,
  getEditPositionLabel,
  getFilePositionLabel,
  getPendingEdits,
  getReviewFlowMode,
  goToNextPendingFile,
  rejectAllInFile,
  rejectEdit,
  selectNextEdit,
  selectPrevEdit,
  toggleCleanView,
  undoLastDecision,
} from "./review-machine";
import { extractTocFromMarkdown, extractTocFromTipTap } from "./toc";
import type { DocumentRecord, FileReviewEntry } from "./types";

function makeReviewFiles(): FileReviewEntry[] {
  return [
    {
      documentId: "chapter-1",
      name: "Глава 1",
      path: "Главы/Глава 1. Обзор литературы.md",
      edits: [
        {
          id: "e-1",
          deleted: "хорошо справляются с генерацией текста",
          inserted: "уверенно пишут связный текст",
          status: "pending",
        },
        {
          id: "e-2",
          deleted: "извлекает релевантные фрагменты",
          inserted: "находит подходящие фрагменты",
          status: "pending",
        },
        {
          id: "e-3",
          deleted: "отвечающий по материалам дисциплины",
          inserted: "который отвечает только по материалам дисциплины",
          status: "pending",
        },
      ],
    },
    {
      documentId: "notes",
      name: "Заметки к теме",
      path: "Заметки к теме.md",
      edits: [
        {
          id: "n-1",
          deleted: "проверить ссылки",
          inserted: "сверить ссылки с ГОСТ Р 7.0.100-2018",
          status: "pending",
        },
      ],
    },
  ];
}

describe("document review state machine", () => {
  it("tracks active edit position, wraps next/prev, and toggles cleanView", () => {
    const initial = createReviewState(makeReviewFiles());
    expect(getReviewFlowMode(initial)).toBe("reviewing");
    expect(getEditPositionLabel(initial)).toBe("1 из 3");
    expect(getFilePositionLabel(initial)).toBe("Глава 1 · 1 из 2");

    const next = selectNextEdit(initial);
    expect(next.currentEditId).toBe("e-2");
    expect(getEditPositionLabel(next)).toBe("2 из 3");

    const prevWrapped = selectPrevEdit(initial);
    expect(prevWrapped.currentEditId).toBe("e-3");
    expect(getEditPositionLabel(prevWrapped)).toBe("3 из 3");

    const clean = toggleCleanView(initial);
    expect(clean.cleanView).toBe(true);
  });

  it("supports accept, reject, per-file bulk actions, undo, and next-file transition", () => {
    const s0 = createReviewState(makeReviewFiles());
    const s1 = acceptEdit(s0, "e-1");
    expect(getEditPositionLabel(s1)).toBe("1 из 2");
    expect(s1.currentEditId).toBe("e-2");

    const s2 = rejectEdit(s1, "e-2");
    expect(getEditPositionLabel(s2)).toBe("1 из 1");

    // Отмена последнего решения возвращает e-2 в pending
    const undone = undoLastDecision(s2);
    expect(undone.currentEditId).toBe("e-2");
    expect(getEditPositionLabel(undone)).toBe("1 из 2");

    // «Принять в файле» переводит в file-checked (есть ещё Заметки к теме)
    const fileChecked = acceptAllInFile(undone);
    expect(getReviewFlowMode(fileChecked)).toBe("file-checked");
    expect(fileChecked.currentEditId).toBeNull();

    // «Следующий файл» переключается на Заметки к теме
    const onNotes = goToNextPendingFile(fileChecked);
    expect(onNotes.activeDocumentId).toBe("notes");
    expect(getReviewFlowMode(onNotes)).toBe("reviewing");
    expect(getEditPositionLabel(onNotes)).toBe("1 из 1");

    // «Отклонить в файле» завершает все файлы
    const allDone = rejectAllInFile(onNotes);
    expect(getReviewFlowMode(allDone)).toBe("all-done");
    const active = getActiveReviewFile(allDone);
    expect(active ? getPendingEdits(active) : []).toEqual([]);

    // Undo после пакетного отклонения восстанавливает правку в заметках
    const restored = undoLastDecision(allDone);
    expect(getReviewFlowMode(restored)).toBe("reviewing");
    expect(restored.currentEditId).toBe("n-1");
  });
});

describe("TOC extraction", () => {
  it("extracts H1–H3 from markdown and ignores headings inside fenced code blocks", () => {
    const md = [
      "# Глава 1. Обзор литературы",
      "",
      "## 1.1 Генерация с извлечением (RAG)",
      "",
      "```markdown",
      "# Заголовок внутри кода",
      "```",
      "",
      "### Подраздел",
      "### Подраздел",
    ].join("\n");

    expect(extractTocFromMarkdown(md)).toEqual([
      {
        id: "глава-1-обзор-литературы",
        level: 1,
        text: "Глава 1. Обзор литературы",
      },
      {
        id: "11-генерация-с-извлечением-rag",
        level: 2,
        text: "1.1 Генерация с извлечением (RAG)",
      },
      { id: "подраздел", level: 3, text: "Подраздел" },
      { id: "подраздел-2", level: 3, text: "Подраздел" },
    ]);
  });

  it("extracts headings from TipTap JSON document", () => {
    const toc = extractTocFromTipTap({
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Глава 1" }],
        },
        {
          type: "paragraph",
          content: [{ type: "text", text: "Обычный абзац" }],
        },
        {
          type: "heading",
          attrs: { level: 2 },
          content: [{ type: "text", text: "1.1 Метод" }],
        },
      ],
    });

    expect(toc).toEqual([
      { id: "глава-1", level: 1, text: "Глава 1" },
      { id: "11-метод", level: 2, text: "1.1 Метод" },
    ]);
  });
});

describe("document comments & summary", () => {
  it("adds, replies, updates status, resolves threads and computes summary counts", () => {
    const doc: DocumentRecord = {
      id: "chapter-1",
      folderId: "folder-ml",
      title: "Глава 1",
      path: "Глава 1.md",
      updatedAt: getNow(),
      markdown: "# Глава 1",
      tiptap: { type: "doc", content: [] },
      citations: [],
      comments: [],
      edits: [
        {
          id: "e-1",
          deleted: "a",
          inserted: "b",
          status: "pending",
        },
      ],
    };

    const withThread = addCommentThread(doc, {
      id: "t-1",
      quote: "RAG заметно снижает",
      anchorFrom: 10,
      anchorTo: 29,
      status: "working",
      resolved: false,
      messages: [
        {
          id: "cm-1",
          author: "Вы",
          authorInitial: "Д",
          authorTone: "folder",
          time: "2 мин",
          mention: "@Аналитик литературы",
          text: "добавь пример из обзора",
        },
      ],
    });

    const replied = replyToCommentThread(
      withThread,
      "t-1",
      {
        id: "cm-2",
        author: "Аналитик литературы",
        authorInitial: "А",
        authorTone: "wait",
        time: "сейчас",
        text: "Предложил правку прямо в тексте — примите или отклоните.",
      },
      "unread"
    );

    expect(replied.comments[0]?.messages).toHaveLength(2);
    expect(toDocumentSummary(replied)).toMatchObject({
      pendingEditsCount: 1,
      unreadCommentsCount: 1,
    });

    const markedDefault = setCommentThreadStatus(replied, "t-1", "default");
    expect(toDocumentSummary(markedDefault).unreadCommentsCount).toBe(0);

    const resolved = resolveCommentThread(replied, "t-1");
    expect(resolved.comments[0]?.resolved).toBe(true);
    expect(toDocumentSummary(resolved).unreadCommentsCount).toBe(0);
  });
});
