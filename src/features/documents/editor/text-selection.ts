import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

import { inlineEditKey } from "@/features/documents/editor/inline-edit";

const selectionPaintKey = new PluginKey("selectionPaint");

/**
 * Выделение мышью рисуется как в макете: заливка, ореол в 1px и радиус 2px.
 * Пока открыта инлайн-правка, её подсветка занимает то же место.
 */
export const TextSelectionPaint = Extension.create({
  name: "textSelectionPaint",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: selectionPaintKey,
        props: {
          decorations(state) {
            const { selection } = state;
            if (!(selection instanceof TextSelection) || selection.empty) {
              return null;
            }
            if (inlineEditKey.getState(state)) return null;
            return DecorationSet.create(state.doc, [
              Decoration.inline(selection.from, selection.to, {
                class: "text-selection",
              }),
            ]);
          },
        },
      }),
    ];
  },
});
