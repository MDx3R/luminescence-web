import { getSchema } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { EditorState } from "@tiptap/pm/state";
import { StarterKit } from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";

import {
  bulkDecisionMessage,
  editsWaitingLabel,
  findTextRange,
  finishedFileMessage,
  mapVerdictMark,
  nextPendingId,
  nextReviewCursor,
  reviewFileMeta,
  shouldCloseReview,
  singleDecisionMessage,
  verdictRange,
  type VerdictMark,
} from "@/features/documents/editor/agent-review";

const markdown = new MarkdownManager({ extensions: [StarterKit] });
const schema = getSchema([StarterKit]);

function parse(source: string): ProseMirrorNode {
  return ProseMirrorNode.fromJSON(schema, markdown.parse(source));
}

describe("agent review text", () => {
  const doc = parse(
    "Модели хорошо справляются с генерацией текста, но система извлекает релевантные фрагменты. Ассистент, отвечающий по материалам дисциплины."
  );

  it("finds each mocked phrase", () => {
    for (const phrase of [
      "хорошо справляются с генерацией текста",
      "извлекает релевантные фрагменты",
      "отвечающий по материалам дисциплины",
    ]) {
      const range = findTextRange(doc, phrase);
      expect(range).not.toBeNull();
      if (!range) return;
      expect(doc.textBetween(range.from, range.to)).toBe(phrase);
    }
  });

  it("finds nothing when the phrase is absent", () => {
    expect(findTextRange(doc, "нет такой фразы")).toBeNull();
  });
});

describe("agent review messages", () => {
  it("names one decision, a finished file, and a bulk decision", () => {
    expect(singleDecisionMessage("ok")).toBe("Правка принята");
    expect(singleDecisionMessage("no")).toBe("Правка отклонена");
    expect(finishedFileMessage(2, 3)).toBe("Правки проверены · принято 2 из 3");
    expect(bulkDecisionMessage("ok", 3)).toBe("Принято 3 правки");
    expect(bulkDecisionMessage("no", 1)).toBe("Отклонено 1 правка");
    expect(bulkDecisionMessage("no", 5)).toBe("Отклонено 5 правок");
  });

  it("steps to the later change, then wraps", () => {
    expect(nextPendingId(["1", "3"], "2")).toBe("3");
    expect(nextPendingId(["1"], "3")).toBe("1");
    expect(nextPendingId([], "1")).toBeNull();
  });

  it("labels a file by how many changes remain", () => {
    expect(reviewFileMeta(2)).toBe("2 правки");
    expect(reviewFileMeta(0)).toBe("проверен");
  });

  it("names how many edits are still waiting", () => {
    expect(editsWaitingLabel(1)).toBe("1 правка ждёт");
    expect(editsWaitingLabel(2)).toBe("2 правки ждут");
    expect(editsWaitingLabel(5)).toBe("5 правок ждут");
    expect(editsWaitingLabel(21)).toBe("21 правка ждёт");
  });
});

describe("agent review cursor", () => {
  it("moves to the next remaining edit after any verdict", () => {
    expect(
      nextReviewCursor(["1", "3"], "1", { decisions: { "2": "ok" } })
    ).toBe("3");
    expect(
      nextReviewCursor(["2", "3"], "1", { decisions: { "1": "ok" } })
    ).toBe("2");
    expect(
      nextReviewCursor(["1", "2"], "3", { decisions: { "3": "no" } })
    ).toBe("1");
    expect(
      nextReviewCursor([], "1", {
        decisions: { "1": "ok", "2": "ok", "3": "ok" },
      })
    ).toBeNull();
  });

  it("stays put when the outlined edit is still there and nothing was decided", () => {
    expect(nextReviewCursor(["1", "2", "3"], "1", undefined)).toBe("1");
  });

  it("follows an explicit focus, including undo of a verdict", () => {
    expect(nextReviewCursor(["1", "2", "3"], "3", { currentId: "2" })).toBe(
      "2"
    );
  });
});

describe("agent review session", () => {
  it("does not leave while this file or another file still has edits", () => {
    expect(
      shouldCloseReview({ pendingHere: 2, decided: 1, othersPending: true })
    ).toBe(false);
    expect(
      shouldCloseReview({ pendingHere: 0, decided: 3, othersPending: true })
    ).toBe(false);
  });

  it("leaves when every file is resolved, and when marks vanished without a verdict", () => {
    expect(
      shouldCloseReview({ pendingHere: 0, decided: 3, othersPending: false })
    ).toBe(true);
    expect(
      shouldCloseReview({ pendingHere: 0, decided: 0, othersPending: true })
    ).toBe(true);
  });
});

describe("agent review undo snapshot", () => {
  const schema = getSchema([StarterKit]);

  function paragraph(text: string) {
    return EditorState.create({
      schema,
      doc: schema.node("doc", null, [
        schema.node("paragraph", null, schema.text(text)),
      ]),
    });
  }

  const mark: VerdictMark = {
    id: "2",
    deleted: "старое",
    inserted: "alpha",
    verdict: "ok",
    from: 1,
    to: 6,
  };

  it("keeps keystrokes typed after the verdict outside the restored range", () => {
    const state = paragraph("alpha beta");
    expect(state.doc.textBetween(1, 6)).toBe("alpha");
    const tr = state.tr.insertText("!", 6);
    const mapped = mapVerdictMark(mark, tr.mapping);
    const next = state.apply(tr);
    expect(verdictRange(next.doc, mapped)).toEqual({ from: 1, to: 6 });
    expect(next.doc.textBetween(6, 7)).toBe("!");
  });

  it("finds the verdict text when the stored range still starts with it", () => {
    const state = paragraph("alpha!");
    expect(verdictRange(state.doc, { ...mark, to: 7 })).toEqual({
      from: 1,
      to: 6,
    });
  });
});
