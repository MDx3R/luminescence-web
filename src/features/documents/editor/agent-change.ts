import { Node, mergeAttributes } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, type Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { ReactNodeViewRenderer } from "@tiptap/react";

import { AgentChangeView } from "@/features/documents/editor/agent-change-view";
import {
  AGENT_CHANGE,
  type AgentReviewMeta,
  type AgentReviewState,
  type ReviewVerdict,
  type VerdictMark,
  agentChangeIds,
  agentReviewKey,
  findTextRange,
  mapVerdictMark,
  nextReviewCursor,
  verdictRange,
} from "@/features/documents/editor/agent-review";
import type { AgentChange as AgentChangeSpec } from "@/features/documents/model";

type AgentChangeOptions = {
  changes: AgentChangeSpec[];
};

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    agentChange: {
      /** Оборачивает фразы макета в правки, не записывая это в историю. */
      seedAgentChanges: () => ReturnType;
      acceptAgentChange: (id: string) => ReturnType;
      rejectAgentChange: (id: string) => ReturnType;
      acceptAllAgentChanges: () => ReturnType;
      rejectAllAgentChanges: () => ReturnType;
      /** Обводит правку и прокручивает к ней. */
      focusAgentChange: (id: string) => ReturnType;
      toggleAgentReviewClean: () => ReturnType;
      /** Возвращает последний вердикт по снимку, не снимая шаг истории. */
      revertAgentVerdict: () => ReturnType;
    };
  }
}

function verdictText(node: ProseMirrorNode, verdict: ReviewVerdict): string {
  return String(verdict === "ok" ? node.attrs.inserted : node.attrs.deleted);
}

type Replaced = { pos: number; node: ProseMirrorNode; verdict: ReviewVerdict };

/** Заменяет узел текстом вердикта. Диапазон считается по итоговой карте. */
function replaceNode(
  tr: Transaction,
  pos: number,
  node: ProseMirrorNode,
  verdict: ReviewVerdict
): Replaced {
  const text = verdictText(node, verdict);
  const from = tr.mapping.map(pos);
  tr.replaceWith(from, from + node.nodeSize, node.type.schema.text(text));
  return { pos, node, verdict };
}

function undoMark(tr: Transaction, item: Replaced): VerdictMark {
  const text = verdictText(item.node, item.verdict);
  const from = tr.mapping.map(item.pos, -1);
  return {
    id: String(item.node.attrs.id),
    deleted: String(item.node.attrs.deleted),
    inserted: String(item.node.attrs.inserted),
    verdict: item.verdict,
    from,
    to: from + text.length,
  };
}

function replaceVerdict(
  doc: ProseMirrorNode,
  tr: Transaction,
  verdict: ReviewVerdict
): { decisions: Record<string, ReviewVerdict>; undo: VerdictMark[] } {
  const decisions: Record<string, ReviewVerdict> = {};
  const replaced: Replaced[] = [];
  const found: { pos: number; node: ProseMirrorNode }[] = [];
  doc.descendants((node, pos) => {
    if (node.type.name === AGENT_CHANGE) found.push({ pos, node });
  });
  found.sort((a, b) => b.pos - a.pos);
  for (const item of found) {
    replaced.push(replaceNode(tr, item.pos, item.node, verdict));
    decisions[String(item.node.attrs.id)] = verdict;
  }
  const undo = replaced.map((item) => undoMark(tr, item));
  undo.sort((a, b) => a.from - b.from);
  return { decisions, undo };
}

function replaceOne(
  doc: ProseMirrorNode,
  tr: Transaction,
  id: string,
  verdict: ReviewVerdict
): VerdictMark | null {
  let replaced: Replaced | null = null;
  doc.descendants((node, pos) => {
    if (replaced || node.type.name !== AGENT_CHANGE) return;
    if (String(node.attrs.id) !== id) return;
    replaced = replaceNode(tr, pos, node, verdict);
    return false;
  });
  if (!replaced) return null;
  const mark = undoMark(tr, replaced);
  tr.setMeta(agentReviewKey, {
    decisions: { [id]: verdict },
    undo: [mark],
  } satisfies AgentReviewMeta);
  return mark;
}

/** Абзац или пункт списка, у которого на поле рисуется сиреневая полоса. */
function gutterHost(
  doc: ProseMirrorNode,
  pos: number
): { from: number; to: number } | null {
  const $pos = doc.resolve(pos);
  let textblock: { from: number; to: number } | null = null;
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    const node = $pos.node(depth);
    const from = $pos.before(depth);
    if (node.type.name === "listItem") {
      return { from, to: from + node.nodeSize };
    }
    if (node.isTextblock) textblock = { from, to: from + node.nodeSize };
  }
  return textblock;
}

/**
 * Правка агента в тексте: зачёркнутый фрагмент и вставка рядом,
 * решение остаётся в редакторе и не уходит на сервер.
 */
export const AgentChange = Node.create<AgentChangeOptions>({
  name: AGENT_CHANGE,
  inline: true,
  group: "inline",
  atom: true,
  selectable: true,
  draggable: false,

  addOptions() {
    return { changes: [] };
  },

  addAttributes() {
    return {
      id: { default: "" },
      deleted: { default: "" },
      inserted: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-agent-change]" }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-agent-change": node.attrs.id,
      }),
      String(node.attrs.deleted),
    ];
  },

  renderText({ node }) {
    return String(node.attrs.deleted);
  },

  renderMarkdown: (node) => String(node.attrs?.deleted ?? ""),

  addCommands() {
    const changes = this.options.changes;
    return {
      seedAgentChanges:
        () =>
        ({ state, tr, dispatch }) => {
          const type = state.schema.nodes[AGENT_CHANGE];
          if (!type || !changes.length) return false;
          const existing = new Set(agentChangeIds(state.doc));
          const located = changes
            .filter((change) => !existing.has(change.id))
            .flatMap((change) => {
              const range = findTextRange(state.doc, change.deleted);
              return range ? [{ change, ...range }] : [];
            })
            .sort((left, right) => right.from - left.from);
          if (!located.length) return false;
          for (const item of located) {
            tr.replaceWith(
              item.from,
              item.to,
              type.create({
                id: item.change.id,
                deleted: item.change.deleted,
                inserted: item.change.inserted,
              })
            );
          }
          tr.setMeta("addToHistory", false);
          dispatch?.(tr);
          return true;
        },
      acceptAgentChange:
        (id) =>
        ({ state, tr, dispatch }) => {
          if (!replaceOne(state.doc, tr, id, "ok")) return false;
          dispatch?.(tr);
          return true;
        },
      rejectAgentChange:
        (id) =>
        ({ state, tr, dispatch }) => {
          if (!replaceOne(state.doc, tr, id, "no")) return false;
          dispatch?.(tr);
          return true;
        },
      acceptAllAgentChanges:
        () =>
        ({ state, tr, dispatch }) => {
          if (!agentChangeIds(state.doc).length) return false;
          const { decisions, undo } = replaceVerdict(state.doc, tr, "ok");
          tr.setMeta(agentReviewKey, {
            decisions,
            undo,
          } satisfies AgentReviewMeta);
          dispatch?.(tr);
          return true;
        },
      rejectAllAgentChanges:
        () =>
        ({ state, tr, dispatch }) => {
          if (!agentChangeIds(state.doc).length) return false;
          const { decisions, undo } = replaceVerdict(state.doc, tr, "no");
          tr.setMeta(agentReviewKey, {
            decisions,
            undo,
          } satisfies AgentReviewMeta);
          dispatch?.(tr);
          return true;
        },
      focusAgentChange:
        (id) =>
        ({ state, tr, dispatch, view }) => {
          if (!agentChangeIds(state.doc).includes(id)) return false;
          if (dispatch) {
            dispatch(
              tr
                .setMeta(agentReviewKey, {
                  currentId: id,
                } satisfies AgentReviewMeta)
                .setMeta("addToHistory", false)
            );
            requestAnimationFrame(() => {
              view.dom
                .querySelector(`[data-agent-id="${CSS.escape(id)}"]`)
                ?.scrollIntoView({ block: "nearest" });
            });
          }
          return true;
        },
      toggleAgentReviewClean:
        () =>
        ({ state, tr, dispatch }) => {
          const clean = agentReviewKey.getState(state)?.clean ?? false;
          dispatch?.(
            tr
              .setMeta(agentReviewKey, {
                clean: !clean,
              } satisfies AgentReviewMeta)
              .setMeta("addToHistory", false)
          );
          return true;
        },
      revertAgentVerdict:
        () =>
        ({ state, tr, dispatch }) => {
          const undo = agentReviewKey.getState(state)?.undo;
          const type = state.schema.nodes[AGENT_CHANGE];
          if (!undo?.length || !type) return false;
          // Нет точного текста — узел встаёт рядом, набор не стирается.
          const located = undo.map((mark) => {
            const range = verdictRange(state.doc, mark);
            const from = Math.max(
              0,
              Math.min(mark.from, state.doc.content.size)
            );
            return { mark, from: range?.from ?? from, to: range?.to ?? from };
          });
          located.sort((a, b) => b.from - a.from);
          for (const item of located) {
            tr.replaceWith(
              item.from,
              item.to,
              type.create({
                id: item.mark.id,
                deleted: item.mark.deleted,
                inserted: item.mark.inserted,
              })
            );
          }
          const first = [...located].sort((a, b) => a.from - b.from)[0];
          tr.setMeta(agentReviewKey, {
            currentId: first?.mark.id ?? null,
            clearDecisions: located.map((item) => item.mark.id),
            undo: null,
          } satisfies AgentReviewMeta);
          dispatch?.(tr);
          return true;
        },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(AgentChangeView, {
      stopEvent: ({ event }) => {
        const target = event.target;
        return target instanceof Element && Boolean(target.closest("button"));
      },
    });
  },

  addProseMirrorPlugins() {
    return [
      new Plugin<AgentReviewState>({
        key: agentReviewKey,
        filterTransaction(tr, state) {
          if (!tr.docChanged) return true;
          const meta = tr.getMeta(agentReviewKey) as
            AgentReviewMeta | undefined;
          const allowed = new Set([
            ...Object.keys(meta?.decisions ?? {}),
            ...(meta?.clearDecisions ?? []),
          ]);
          const after = new Set(agentChangeIds(tr.doc));
          return agentChangeIds(state.doc).every(
            (id) => after.has(id) || allowed.has(id)
          );
        },
        state: {
          init: () => ({
            currentId: null,
            clean: false,
            decisions: {},
            undo: null,
          }),
          apply(tr, value) {
            const meta = tr.getMeta(agentReviewKey) as
              AgentReviewMeta | undefined;
            const decisions = { ...value.decisions, ...meta?.decisions };
            for (const id of meta?.clearDecisions ?? []) delete decisions[id];
            const ids = agentChangeIds(tr.doc);
            if (tr.docChanged) {
              for (const id of Object.keys(decisions)) {
                if (ids.includes(id)) delete decisions[id];
              }
            }
            let undo = value.undo;
            if (undo && tr.docChanged && meta?.undo === undefined) {
              undo = undo.map((mark) => mapVerdictMark(mark, tr.mapping));
              if (undo.some((mark) => ids.includes(mark.id))) undo = null;
            }
            if (meta && "undo" in meta) undo = meta.undo ?? null;
            return {
              currentId: nextReviewCursor(ids, value.currentId, meta),
              clean: meta?.clean ?? value.clean,
              decisions,
              undo,
            };
          },
        },
        props: {
          decorations(state) {
            const hosts = new Map<number, number>();
            state.doc.descendants((node, pos) => {
              if (node.type.name !== AGENT_CHANGE) return;
              const host = gutterHost(state.doc, pos);
              if (host) hosts.set(host.from, host.to);
            });
            if (!hosts.size) return null;
            return DecorationSet.create(
              state.doc,
              [...hosts].map(([from, to]) =>
                Decoration.node(from, to, { class: "agent-change-block" })
              )
            );
          },
        },
      }),
    ];
  },
});
