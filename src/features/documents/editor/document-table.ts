import type { Editor } from "@tiptap/core";
import { Extension } from "@tiptap/core";
import { TableView } from "@tiptap/extension-table";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import {
  Plugin,
  PluginKey,
  TextSelection,
  type Transaction,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { EditorView } from "@tiptap/pm/view";

const editors = new WeakMap<EditorView, Editor>();

const PLUS =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>';

/** Заголовок над вставленной таблицей: серый, пока это заготовка. */
export const TABLE_TITLE = "Название таблицы";

export const TableTitle = Extension.create({
  name: "tableTitle",

  addGlobalAttributes() {
    return [
      {
        types: ["paragraph"],
        attributes: {
          tableTitle: {
            default: null,
            parseHTML: (element) =>
              element.hasAttribute("data-table-title") ? true : null,
            renderHTML: (attributes) =>
              attributes.tableTitle ? { "data-table-title": "" } : {},
          },
        },
      },
    ];
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        appendTransaction(transactions, _old, state) {
          if (!transactions.some((tr) => tr.docChanged)) return null;
          let tr: Transaction | null = null;
          state.doc.descendants((node, pos) => {
            if (node.type.name !== "paragraph" || !node.attrs.tableTitle) {
              return;
            }
            if (node.textContent === TABLE_TITLE) return;
            tr ??= state.tr;
            tr.setNodeMarkup(pos, undefined, {
              ...node.attrs,
              tableTitle: null,
            });
          });
          return tr;
        },
      }),
    ];
  },
});

/**
 * Редактор доступен виду таблицы: кнопки строк и столбцов вызывают команды.
 */
export const TableEditorBridge = Extension.create({
  name: "tableEditorBridge",

  addProseMirrorPlugins() {
    const editor = this.editor;
    return [
      new Plugin({
        key: new PluginKey("tableEditorBridge"),
        view(view) {
          editors.set(view, editor);
          return {
            destroy() {
              editors.delete(view);
            },
          };
        },
        props: {
          decorations(state) {
            if ("$anchorCell" in state.selection) return null;
            const { $from } = state.selection;
            for (let depth = $from.depth; depth > 0; depth -= 1) {
              const node = $from.node(depth);
              if (
                node.type.name !== "tableCell" &&
                node.type.name !== "tableHeader"
              ) {
                continue;
              }
              const from = $from.before(depth);
              return DecorationSet.create(state.doc, [
                Decoration.node(from, from + node.nodeSize, {
                  class: "is-active-cell",
                }),
              ]);
            }
            return null;
          },
        },
      }),
    ];
  },
});

/**
 * Таблица макета: на всю ширину, шапка и кнопки «+» на границах
 * строк и столбцов. Кнопки живут вне contentDOM, чтобы редактор их не стирал.
 */
export class DocumentTableView extends TableView {
  private controls: HTMLDivElement;
  private editorView: EditorView;
  private observer: ResizeObserver;

  constructor(
    node: ProseMirrorNode,
    cellMinWidth: number,
    view: EditorView,
    htmlAttributes?: Record<string, unknown>
  ) {
    super(node, cellMinWidth, view, htmlAttributes);
    this.editorView = view;
    this.dom.classList.add("tbl");
    this.stretch();
    this.controls = document.createElement("div");
    this.controls.className = "tbl-controls";
    this.dom.append(this.controls);
    this.observer = new ResizeObserver(() => this.paint());
    this.observer.observe(this.table);
    this.paint();
  }

  update(node: ProseMirrorNode): boolean {
    const ok = super.update(node);
    if (!ok) return false;
    this.stretch();
    this.paint();
    return true;
  }

  destroy(): void {
    this.observer.disconnect();
  }

  private stretch() {
    this.table.style.width = "100%";
    this.table.style.minWidth = "";
  }

  private paint() {
    const wrap = this.dom.getBoundingClientRect();
    this.controls.replaceChildren();
    if (wrap.width === 0) return;
    const rows = [...(this.table.tBodies[0]?.rows ?? [])];
    for (const row of rows) {
      const cells = [...row.cells];
      cells.forEach((cell, index) => {
        const box = cell.getBoundingClientRect();
        if (cell.tagName === "TH") {
          this.button({
            label: "Вставить столбец",
            left: box.left - wrap.left - 10,
            top: box.top - wrap.top - 14,
            run: (editor) => editor.chain().focus().addColumnBefore().run(),
            cell,
          });
          if (index === cells.length - 1) {
            this.button({
              label: "Вставить столбец",
              left: box.right - wrap.left - 10,
              top: box.top - wrap.top - 14,
              run: (editor) => editor.chain().focus().addColumnAfter().run(),
              cell,
            });
          }
        }
        if (index === 0) {
          this.button({
            label: "Вставить строку",
            left: box.left - wrap.left - 32,
            top: box.bottom - wrap.top - 10,
            run: (editor) => editor.chain().focus().addRowAfter().run(),
            cell,
          });
        }
      });
    }
  }

  private button({
    label,
    left,
    top,
    cell,
    run,
  }: {
    label: string;
    left: number;
    top: number;
    cell: HTMLTableCellElement;
    run: (editor: Editor) => void;
  }) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tbl-mid";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.style.left = `${left}px`;
    button.style.top = `${top}px`;
    button.innerHTML = PLUS;
    button.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const editor = editors.get(this.editorView);
      if (!editor) return;
      const pos = this.editorView.posAtDOM(cell, 0);
      const selection = TextSelection.near(
        this.editorView.state.doc.resolve(pos)
      );
      this.editorView.dispatch(
        this.editorView.state.tr.setSelection(selection)
      );
      run(editor);
    });
    this.controls.append(button);
  }
}
