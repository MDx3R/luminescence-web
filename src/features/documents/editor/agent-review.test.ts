import { getSchema } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { StarterKit } from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";

import {
  bulkDecisionMessage,
  findTextRange,
  finishedFileMessage,
  nextPendingId,
  reviewFileMeta,
  singleDecisionMessage,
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
});
