import { Extension } from "@tiptap/core";
import type { Node as ProseMirrorNode, Schema } from "@tiptap/pm/model";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/** Предложенная замена фрагмента: подпись действия и новый текст. */
export type InlineProposal = { label: string; text: string };

/**
 * Фрагмент, к которому открыт инлайн-редактор. Пока предложения нет,
 * фрагмент подсвечен как выделение; с предложением — старый текст
 * зачёркнут, новый показан следом.
 */
export type InlineEditState = {
  from: number;
  to: number;
  proposal: InlineProposal | null;
} | null;

export const inlineEditKey = new PluginKey<InlineEditState>("inlineEdit");

type InlineEditMeta =
  | { type: "open"; from: number; to: number }
  | { type: "propose"; proposal: InlineProposal | null }
  | { type: "close" };

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    inlineEdit: {
      /** Открывает инлайн-редактор для выделенного фрагмента. */
      openInlineEdit: () => ReturnType;
      /** Показывает предложение или возвращает к выбору действия. */
      proposeInlineEdit: (proposal: InlineProposal | null) => ReturnType;
      /** Заменяет фрагмент предложенным текстом. */
      acceptInlineEdit: () => ReturnType;
      closeInlineEdit: () => ReturnType;
      /** Сразу подставляет мок в выделение и закрывает инлайн-редактор. Заметку не открывает. */
      applySelectionMock: (text: string) => ReturnType;
    };
  }
}

/** «[4]» в предложенном тексте становится ссылкой на источник, а не текстом. */
export function inlineNodes(schema: Schema, text: string): ProseMirrorNode[] {
  const citation = schema.nodes.citation;
  if (!citation) return [schema.text(text)];
  return text
    .split(/(\[\d+\])/)
    .filter(Boolean)
    .map((part) => {
      const number = /^\[(\d+)\]$/.exec(part)?.[1];
      return number
        ? citation.create({ number: Number(number) })
        : schema.text(part);
    });
}

/** Поле инлайн-редактора: без предложения фрагмент просто выделен. */
export const inlineEditPlugin = new Plugin<InlineEditState>({
  key: inlineEditKey,
  state: {
    init: () => null,
    apply: (tr, value) => {
      const change = tr.getMeta(inlineEditKey) as InlineEditMeta | undefined;
      if (change?.type === "open") {
        return { from: change.from, to: change.to, proposal: null };
      }
      if (change?.type === "close") return null;
      if (!value) return null;
      const next =
        change?.type === "propose"
          ? { ...value, proposal: change.proposal }
          : value;
      if (!tr.docChanged) return next;
      const from = tr.mapping.map(next.from, 1);
      const to = tr.mapping.map(next.to, -1);
      // Фрагмент удалили другой правкой: предлагать нечего.
      return from < to ? { ...next, from, to } : null;
    },
  },
  props: {
    decorations(state) {
      const current = inlineEditKey.getState(state);
      if (!current) return null;
      const { from, to, proposal } = current;
      if (!proposal) return null;
      return DecorationSet.create(state.doc, [
        Decoration.inline(from, to, { class: "inline-edit-removed" }),
        Decoration.widget(
          to,
          () => {
            const holder = document.createElement("span");
            const added = document.createElement("span");
            added.className = "inline-edit-added";
            added.textContent = proposal.text;
            // Пробел между фразами, как в макете: он сам без подложки.
            holder.append(document.createTextNode(" "), added);
            return holder;
          },
          { side: 1, key: proposal.text }
        ),
      ]);
    },
  },
});

/** Инлайн-правка выделенного фрагмента с помощью ИИ. */
export const InlineEdit = Extension.create({
  name: "inlineEdit",

  addCommands() {
    const meta = (value: InlineEditMeta) => value;
    return {
      openInlineEdit:
        () =>
        ({ state, tr, dispatch }) => {
          const { from, to, empty } = state.selection;
          if (empty) return false;
          dispatch?.(
            tr.setMeta(inlineEditKey, meta({ type: "open", from, to }))
          );
          return true;
        },
      proposeInlineEdit:
        (proposal) =>
        ({ state, tr, dispatch }) => {
          if (!inlineEditKey.getState(state)) return false;
          dispatch?.(
            tr.setMeta(inlineEditKey, meta({ type: "propose", proposal }))
          );
          return true;
        },
      acceptInlineEdit:
        () =>
        ({ state, tr, dispatch }) => {
          const current = inlineEditKey.getState(state);
          if (!current?.proposal) return false;
          const nodes = inlineNodes(state.schema, current.proposal.text);
          tr.replaceWith(current.from, current.to, nodes);
          // Курсор после нового текста: выделение снова открыло бы панель.
          const end = tr.mapping.map(current.to);
          tr.setSelection(TextSelection.create(tr.doc, end));
          dispatch?.(tr.setMeta(inlineEditKey, meta({ type: "close" })));
          return true;
        },
      closeInlineEdit:
        () =>
        ({ tr, dispatch }) => {
          dispatch?.(tr.setMeta(inlineEditKey, meta({ type: "close" })));
          return true;
        },
      /**
       * Подставляет мок в выделение. Диапазон правки после замены
       * ещё не пустой, поэтому поле закрывается тем же шагом, а не
       * остаётся над уже подставленным текстом.
       */
      applySelectionMock:
        (text: string) =>
        ({ state, tr, dispatch }) => {
          const { from, to, empty } = state.selection;
          if (empty || !text) return false;
          tr.replaceWith(from, to, inlineNodes(state.schema, text));
          const end = tr.mapping.map(to);
          tr.setSelection(TextSelection.create(tr.doc, end));
          tr.setMeta(inlineEditKey, meta({ type: "close" }));
          dispatch?.(tr);
          return true;
        },
    };
  },

  addKeyboardShortcuts() {
    return { "Mod-j": () => this.editor.commands.openInlineEdit() };
  },

  addProseMirrorPlugins() {
    return [inlineEditPlugin];
  },
});
