import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { PluginKey } from "@tiptap/pm/state";
import type { Mapping } from "@tiptap/pm/transform";

import { formatCount, pluralize } from "@/lib/plural";
import { EDIT_FORMS } from "@/lib/word-forms";

/** Имя узла правки агента в схеме редактора. */
export const AGENT_CHANGE = "agentChange";

export type ReviewVerdict = "ok" | "no";

/** Текст, которым вердикт заменил правку: «Отменить» вернёт узел на это место. */
export type VerdictMark = {
  id: string;
  deleted: string;
  inserted: string;
  verdict: ReviewVerdict;
  from: number;
  to: number;
};

export type AgentReviewState = {
  /** Какая правка обведена: к ней относятся стрелки островка. */
  currentId: string | null;
  /** «Без пометок»: зачёркнутое скрыто, новый текст без подложки. */
  clean: boolean;
  decisions: Record<string, ReviewVerdict>;
  /** Последний вердикт. Кнопка «Отменить» возвращает его, не трогая историю. */
  undo: VerdictMark[] | null;
};

export type AgentReviewMeta = {
  currentId?: string | null;
  clean?: boolean;
  decisions?: Record<string, ReviewVerdict>;
  /** Снять вердикт: узел правки снова в тексте. */
  clearDecisions?: string[];
  undo?: VerdictMark[] | null;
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

/** Подсказка янтарной точки: сколько правок этого файла ещё ждут решения. */
export function editsWaitingLabel(count: number): string {
  return `${count} ${pluralize(count, ["правка ждёт", "правки ждут", "правок ждут"])}`;
}

/**
 * Куда перенести обводку после транзакции.
 * Любой вердикт сдвигает её на следующую по номеру оставшуюся правку,
 * а не только исчезновение той, что была обведена.
 * Явный currentId (фокус или «Отменить») важнее.
 */
export function nextReviewCursor(
  ids: readonly string[],
  currentId: string | null,
  meta: AgentReviewMeta | undefined
): string | null {
  if (
    meta &&
    "currentId" in meta &&
    meta.currentId &&
    ids.includes(meta.currentId)
  ) {
    return meta.currentId;
  }
  const decided = Object.keys(meta?.decisions ?? {});
  if (decided.length > 0) {
    const last = [...decided].sort((a, b) => Number(a) - Number(b)).at(-1);
    return last ? nextPendingId(ids, last) : null;
  }
  const current =
    meta && "currentId" in meta ? (meta.currentId ?? null) : currentId;
  if (current && ids.includes(current)) return current;
  if (current) return nextPendingId(ids, current);
  return ids[0] ?? null;
}

/**
 * Островок правок закрывается, когда в этом файле не осталось пометок
 * и либо вердиктов не было (пометки не сняты решением), либо другие
 * файлы тоже без правок. Клик «Следующий файл» сам по себе не закрывает.
 */
export function shouldCloseReview({
  pendingHere,
  decided,
  othersPending,
}: {
  pendingHere: number;
  decided: number;
  othersPending: boolean;
}): boolean {
  if (pendingHere > 0) return false;
  if (decided === 0) return true;
  return !othersPending;
}

/** Сдвиг диапазона вердикта вслед за правками вокруг него, без чужого текста. */
export function mapVerdictMark(
  mark: VerdictMark,
  mapping: Mapping
): VerdictMark {
  return {
    ...mark,
    from: mapping.map(mark.from, -1),
    to: mapping.map(mark.to, -1),
  };
}

/**
 * Где сейчас лежит текст вердикта. Набор после него не входит в диапазон,
 * поэтому «Отменить» не съедает набранное за время уведомления.
 */
export function verdictRange(
  doc: ProseMirrorNode,
  mark: VerdictMark
): { from: number; to: number } | null {
  const expected = mark.verdict === "ok" ? mark.inserted : mark.deleted;
  if (!expected) return null;
  const end = Math.min(mark.to, doc.content.size);
  if (mark.from >= 0 && mark.from < end) {
    const slice = doc.textBetween(mark.from, end);
    if (slice === expected || slice.startsWith(expected)) {
      return { from: mark.from, to: mark.from + expected.length };
    }
  }
  return findTextRange(doc, expected);
}
