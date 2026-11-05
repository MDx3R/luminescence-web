import { getSchema, type JSONContent } from "@tiptap/core";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { MarkdownManager } from "@tiptap/markdown";
import { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { StarterKit } from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";

import { findChatEditRange } from "@/features/documents/editor/chat-edit";
import { Citation } from "@/features/documents/editor/citation";
import { inlineNodes } from "@/features/documents/editor/inline-edit";

const extensions = [StarterKit, Citation];
const markdown = new MarkdownManager({ extensions });
const schema = getSchema(extensions);

function citationsIn(content: JSONContent): number[] {
  const own =
    content.type === "citation" ? [Number(content.attrs?.number)] : [];
  return [...own, ...(content.content ?? []).flatMap(citationsIn)];
}

function parse(source: string): ProseMirrorNode {
  return ProseMirrorNode.fromJSON(schema, markdown.parse(source));
}

describe("checklist markdown", () => {
  const checklist = new MarkdownManager({
    extensions: [StarterKit, TaskList, TaskItem],
  });

  it("round-trips a task list", () => {
    const source = "- [ ] Черновик\n- [x] Готово";
    expect(checklist.serialize(checklist.parse(source))).toBe(source);
  });
});

describe("citation markdown", () => {
  it("parses [n] as a citation, even before a colon", () => {
    expect(citationsIn(markdown.parse("Факт [1]. Описание [2]:"))).toEqual([
      1, 2,
    ]);
  });

  it("leaves links and link definitions alone", () => {
    const doc = markdown.parse("См. [3](https://example.org) и [4][ref].");
    expect(citationsIn(doc)).toEqual([]);
  });

  it("writes citations back as [n]", () => {
    expect(markdown.serialize(markdown.parse("Факт [1]."))).toBe("Факт [1].");
  });
});

describe("chat edit range", () => {
  const doc = parse(
    "# Заголовок\n\nАбзац.\n\n## Правка\n\nПервый.\n\n> Пример.\n\nПосле правки."
  );

  it("spans the heading and the edit's blocks", () => {
    const range = findChatEditRange(doc, {
      editId: "edit",
      chatTitle: "Чат",
      heading: "Правка",
      blockCount: 3,
    });
    expect(range?.status).toBe("pending");
    if (range?.status !== "pending") return;
    const text = doc.textBetween(range.from, range.to, "|");
    expect(text).toBe("Правка|Первый.|Пример.");
  });

  it("finds nothing without the heading", () => {
    expect(
      findChatEditRange(doc, {
        editId: "edit",
        chatTitle: "Чат",
        heading: "Нет такого",
        blockCount: 1,
      })
    ).toBeNull();
  });
});

describe("inline edit text", () => {
  it("turns [n] into citation nodes", () => {
    const nodes = inlineNodes(schema, "Факт [4].");
    expect(nodes.map((node) => node.type.name)).toEqual([
      "text",
      "citation",
      "text",
    ]);
    expect(nodes[1]?.attrs.number).toBe(4);
  });
});
