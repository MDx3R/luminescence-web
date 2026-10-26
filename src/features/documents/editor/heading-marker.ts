import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/**
 * Уровень каждого заголовка виден слева от него как «##»: бледно у всех
 * и ярче у заголовка, где стоит курсор. Остальной текст выглядит как документ.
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
            const current =
              $head.parent.type.name === "heading" ? $head.before() : -1;
            const markers: Decoration[] = [];
            state.doc.forEach((node, pos) => {
              if (node.type.name !== "heading") return;
              markers.push(
                Decoration.node(pos, pos + node.nodeSize, {
                  "data-marker": "#".repeat(Number(node.attrs.level)),
                  class: pos === current ? "is-current" : "",
                })
              );
            });
            return DecorationSet.create(state.doc, markers);
          },
        },
      }),
    ];
  },
});
