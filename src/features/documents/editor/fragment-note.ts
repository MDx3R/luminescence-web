import { Extension } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/** Заметка на выделении: диапазон в документе, без запроса к модели. */
export type FragmentNote = { from: number; to: number };

export const fragmentNoteKey = new PluginKey<FragmentNote[]>("fragmentNote");

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fragmentNote: {
      /** Подчёркивает фрагмент и увеличивает значок заметок у абзаца. */
      addFragmentNote: (range: { from: number; to: number }) => ReturnType;
    };
  }
}

function mapNotes(
  notes: readonly FragmentNote[],
  mapping: { map: (pos: number, assoc: number) => number }
): FragmentNote[] {
  return notes.flatMap((note) => {
    const from = mapping.map(note.from, 1);
    const to = mapping.map(note.to, -1);
    return from < to ? [{ from, to }] : [];
  });
}

/** Значок на поле абзаца: контур комментария и число заметок. */
function noteBadge(count: number): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "fragment-note-count";
  button.setAttribute("aria-label", `Комментарии к фрагменту: ${count}`);
  button.contentEditable = "false";
  button.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.5-4.3A7.5 7.5 0 1 1 20 11.5z"></path></svg>';
  button.append(document.createTextNode(String(count)));
  return button;
}

function noteDecorations(
  doc: ProseMirrorNode,
  notes: readonly FragmentNote[]
): DecorationSet {
  const decorations: Decoration[] = [];
  const counts = new Map<number, number>();
  for (const note of notes) {
    const from = Math.max(0, Math.min(note.from, doc.content.size));
    const to = Math.max(from, Math.min(note.to, doc.content.size));
    if (from >= to) continue;
    doc.nodesBetween(from, to, (node, pos) => {
      if (!node.isTextblock) return;
      const start = Math.max(from, pos + 1);
      const end = Math.min(to, pos + node.nodeSize - 1);
      if (start >= end) return;
      decorations.push(
        Decoration.inline(start, end, { class: "fragment-note" })
      );
      counts.set(pos, (counts.get(pos) ?? 0) + 1);
    });
  }
  for (const [pos, count] of counts) {
    const node = doc.nodeAt(pos);
    if (!node) continue;
    decorations.push(
      Decoration.node(pos, pos + node.nodeSize, {
        class: "has-fragment-note",
      })
    );
    decorations.push(
      Decoration.widget(pos + 1, () => noteBadge(count), {
        side: -1,
        ignoreSelection: true,
        stopEvent: () => true,
        key: `fragment-note-${pos}-${count}`,
      })
    );
  }
  return DecorationSet.create(doc, decorations);
}

/**
 * Локальные заметки к выделению. После отправки фрагмент остаётся
 * с янтарным подчёркиванием, а на поле абзаца — значок с числом.
 */
export const FragmentNoteMark = Extension.create({
  name: "fragmentNote",

  addCommands() {
    return {
      addFragmentNote:
        (range) =>
        ({ state, tr, dispatch }) => {
          const from = Math.min(range.from, range.to);
          const to = Math.max(range.from, range.to);
          if (from >= to || to > state.doc.content.size) return false;
          const notes = fragmentNoteKey.getState(state) ?? [];
          dispatch?.(
            tr
              .setMeta(fragmentNoteKey, [...notes, { from, to }])
              .setMeta("addToHistory", false)
              .setSelection(TextSelection.create(state.doc, to))
          );
          return true;
        },
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin<FragmentNote[]>({
        key: fragmentNoteKey,
        state: {
          init: () => [],
          apply: (tr, value) => {
            const next = tr.getMeta(fragmentNoteKey) as
              FragmentNote[] | undefined;
            if (next) return next;
            return tr.docChanged ? mapNotes(value, tr.mapping) : value;
          },
        },
        props: {
          decorations(state) {
            const notes = fragmentNoteKey.getState(state) ?? [];
            if (notes.length === 0) return null;
            return noteDecorations(state.doc, notes);
          },
        },
      }),
    ];
  },
});
