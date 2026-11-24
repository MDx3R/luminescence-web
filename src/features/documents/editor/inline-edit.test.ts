import { getSchema } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { EditorState, TextSelection } from "@tiptap/pm/state";
import { StarterKit } from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";

import {
  inlineEditKey,
  inlineEditPlugin,
  inlineNodes,
} from "@/features/documents/editor/inline-edit";

const extensions = [StarterKit];
const markdown = new MarkdownManager({ extensions });
const schema = getSchema(extensions);

function stateOf(source: string) {
  const doc = ProseMirrorNode.fromJSON(schema, markdown.parse(source));
  return EditorState.create({ doc, plugins: [inlineEditPlugin] });
}

describe("inline editor field", () => {
  it("closes when a one-shot replacement keeps a non-empty range", () => {
    const phrase = "Студентам";
    let state = stateOf("Студентам нужны ответы.");
    const from = 1;
    const to = 1 + phrase.length;
    state = state.apply(
      state.tr.setMeta(inlineEditKey, { type: "open", from, to })
    );
    expect(inlineEditKey.getState(state)?.proposal).toBeNull();

    const tr = state.tr;
    tr.replaceWith(from, to, inlineNodes(state.schema, "Авторам"));
    tr.setSelection(TextSelection.create(tr.doc, tr.mapping.map(to)));
    tr.setMeta(inlineEditKey, { type: "close" });
    state = state.apply(tr);

    expect(inlineEditKey.getState(state)).toBeNull();
    expect(state.doc.textContent.startsWith("Авторам нужны")).toBe(true);
  });
});
