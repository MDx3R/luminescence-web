import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { PluginKey } from "@tiptap/pm/state";

import { formatCount } from "@/lib/plural";
import { EDIT_FORMS } from "@/lib/word-forms";

/** Имя узла правки агента в схеме редактора. */
export const AGENT_CHANGE = "agentChange";

export type ReviewVerdict = "ok" | "no";

export type AgentReviewState = {
  /** Какая правка обведена: к ней относятся стрелки островка. */
  currentId: string | null;
  /** «Без пометок»: зачёркнутое скрыто, новый текст без подложки. */
  clean: boolean;
  decisions: Record<string, ReviewVerdict>;
};

export type AgentReviewMeta = {
  currentId?: string | null;
  clean?: boolean;
  decisions?: Record<string, ReviewVerdict>;
};

export const agentReviewKey = new PluginKey<AgentReviewState>("agentReview");

/** Первое вхождение фразы, даже если метка разрезала текст на части. */
export function findTextRange(
  doc: ProseMirrorNode,
  text: string
): { from: number; to: number } | null {
  if (!text) return null;
  let buffer = "";
  const starts: number[] = [];
  doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    for (let index = 0; index < node.text.length; index += 1) {
      buffer += node.text[index];
      starts.push(pos + index);
    }
  });
  const found = buffer.indexOf(text);
  if (found < 0) return null;
  const from = starts[found];
  const last = starts[found + text.length - 1];
  if (from === undefined || last === undefined) return null;
  return { from, to: last + 1 };
}

/** Правки в порядке текста. */
export function agentChangeIds(doc: ProseMirrorNode): string[] {
  const ids: string[] = [];
  doc.descendants((node) => {
    if (node.type.name === AGENT_CHANGE) ids.push(String(node.attrs.id));
  });
  return ids;
}

/**
 * Следующая правка после решённой: та, что ниже по тексту,
 * иначе первая из оставшихся.
 */
export function nextPendingId(
  remaining: readonly string[],
  decided: string
): string | null {
  return (
    remaining.find((id) => Number(id) > Number(decided)) ?? remaining[0] ?? null
  );
}

export function singleDecisionMessage(verdict: ReviewVerdict): string {
  return verdict === "ok" ? "Правка принята" : "Правка отклонена";
}

export function finishedFileMessage(accepted: number, total: number): string {
  return `Правки проверены · принято ${accepted} из ${total}`;
}

export function bulkDecisionMessage(
  verdict: ReviewVerdict,
  count: number
): string {
  const verb = verdict === "ok" ? "Принято" : "Отклонено";
  return `${verb} ${formatCount(count, EDIT_FORMS)}`;
}

/** Подпись файла в списке островка. */
export function reviewFileMeta(pending: number): string {
  return pending > 0 ? formatCount(pending, EDIT_FORMS) : "проверен";
}
