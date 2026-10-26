import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/**
 * Разметка Markdown видна только в строке с курсором: у заголовка, где стоит
 * курсор, слева появляются «##». Остальной текст выглядит как документ.
 */
export const HeadingMarker = Extension.create({
  name: "headingMarker",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("headingMarker"),
        props: {
          decorations(state) {
            const { $head } = state.selection;
            const heading = $head.parent;
            if (heading.type.name !== "heading") return null;
            const pos = $head.before();
            return DecorationSet.create(state.doc, [
              Decoration.node(pos, pos + heading.nodeSize, {
                "data-marker": "#".repeat(Number(heading.attrs.level)),
              }),
            ]);
          },
        },
      }),
    ];
  },
});
