import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/**
 * Подпись под заголовком источника: откуда взят текст. Не часть текста,
 * поэтому не редактируется и не попадает в Markdown.
 */
export const SourceNote = Extension.create<{ text: string | undefined }>({
  name: "sourceNote",

  addOptions() {
    return { text: undefined };
  },

  addProseMirrorPlugins() {
    const { text } = this.options;
    if (!text) return [];
    return [
      new Plugin({
        key: new PluginKey("sourceNote"),
        props: {
          decorations(state) {
            const title = state.doc.firstChild;
            if (title?.type.name !== "heading") return null;
            return DecorationSet.create(state.doc, [
              Decoration.widget(
                title.nodeSize,
                () => {
                  const note = document.createElement("p");
                  note.className = "source-note";
                  note.contentEditable = "false";
                  note.textContent = text;
                  return note;
                },
                { side: -1, key: "source-note" }
              ),
            ]);
          },
        },
      }),
    ];
  },
});
