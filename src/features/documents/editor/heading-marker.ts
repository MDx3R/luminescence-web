import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

import { nextHeadingLevel } from "@/features/documents/editor/heading-level";

/**
 * Слева от заголовка кнопка H1–H3. Видна у заголовка под курсором
 * и при наведении; клик переключает уровень.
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
              const level = Number(node.attrs.level);
              const here = pos === current;
              markers.push(
                Decoration.widget(
                  pos + 1,
                  (view, getPos) => {
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = here
                      ? "heading-level is-current tip"
                      : "heading-level tip";
                    button.textContent = `H${level}`;
                    button.setAttribute(
                      "aria-label",
                      `Уровень заголовка: ${level}`
                    );
                    button.dataset.tip = `Заголовок ${level} · сменить уровень`;
                    button.addEventListener("mousedown", (event) => {
                      event.preventDefault();
                      const at = getPos();
                      if (at == null) return;
                      const $pos = view.state.doc.resolve(at);
                      if ($pos.parent.type.name !== "heading") return;
                      view.dispatch(
                        view.state.tr.setNodeMarkup($pos.before(), undefined, {
                          ...$pos.parent.attrs,
                          level: nextHeadingLevel(
                            Number($pos.parent.attrs.level)
                          ),
                        })
                      );
                    });
                    return button;
                  },
                  {
                    side: -1,
                    ignoreSelection: true,
                    stopEvent: () => true,
                    key: `heading-level-${pos}-${level}-${here ? "on" : "off"}`,
                  }
                )
              );
            });
            return DecorationSet.create(state.doc, markers);
          },
        },
      }),
    ];
  },
});
