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
  agentChangeIds,
  agentReviewKey,
  findTextRange,
  nextPendingId,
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
    };
  }
}

function replaceVerdict(
  doc: ProseMirrorNode,
  tr: Transaction,
  verdict: ReviewVerdict
): Record<string, ReviewVerdict> {
  const decisions: Record<string, ReviewVerdict> = {};
  const found: { pos: number; node: ProseMirrorNode }[] = [];
  doc.descendants((node, pos) => {
    if (node.type.name === AGENT_CHANGE) found.push({ pos, node });
  });
  found.sort((a, b) => b.pos - a.pos);
  for (const item of found) {
    const text = String(
      verdict === "ok" ? item.node.attrs.inserted : item.node.attrs.deleted
    );
    tr.replaceWith(
      item.pos,
      item.pos + item.node.nodeSize,
      doc.type.schema.text(text)
    );
    decisions[String(item.node.attrs.id)] = verdict;
  }
  return decisions;
}

function replaceOne(
  doc: ProseMirrorNode,
  tr: Transaction,
  id: string,
  verdict: ReviewVerdict
): boolean {
  let replaced = false;
  doc.descendants((node, pos) => {
    if (replaced || node.type.name !== AGENT_CHANGE) return;
    if (String(node.attrs.id) !== id) return;
    const text = String(
      verdict === "ok" ? node.attrs.inserted : node.attrs.deleted
    );
    tr.replaceWith(pos, pos + node.nodeSize, doc.type.schema.text(text));
    replaced = true;
    return false;
  });
  if (replaced) {
    tr.setMeta(agentReviewKey, {
      decisions: { [id]: verdict },
    } satisfies AgentReviewMeta);
  }
  return replaced;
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
          const decisions = replaceVerdict(state.doc, tr, "ok");
          tr.setMeta(agentReviewKey, { decisions } satisfies AgentReviewMeta);
          dispatch?.(tr);
          return true;
        },
      rejectAllAgentChanges:
        () =>
        ({ state, tr, dispatch }) => {
          if (!agentChangeIds(state.doc).length) return false;
          const decisions = replaceVerdict(state.doc, tr, "no");
          tr.setMeta(agentReviewKey, { decisions } satisfies AgentReviewMeta);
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
        state: {
          init: () => ({ currentId: null, clean: false, decisions: {} }),
          apply(tr, value) {
            const meta = tr.getMeta(agentReviewKey) as
              AgentReviewMeta | undefined;
            const decisions = { ...value.decisions, ...meta?.decisions };
            const ids = agentChangeIds(tr.doc);
            if (tr.docChanged) {
              for (const id of Object.keys(decisions)) {
                if (ids.includes(id)) delete decisions[id];
              }
            }
            let currentId =
              meta && "currentId" in meta
                ? (meta.currentId ?? null)
                : value.currentId;
            if (currentId && !ids.includes(currentId)) {
              currentId = nextPendingId(ids, currentId);
            } else if (!currentId && ids.length > 0) {
              currentId = ids[0] ?? null;
            }
            return {
              currentId,
              clean: meta?.clean ?? value.clean,
              decisions,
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
