"use client";

import type { Editor } from "@tiptap/core";

import {
  type ReviewVerdict,
  agentChangeIds,
  agentReviewKey,
  bulkDecisionMessage,
  finishedFileMessage,
  singleDecisionMessage,
} from "@/features/documents/editor/agent-review";
import { useDocumentStore } from "@/features/documents/store/document-store-context";

/** Сколько уведомление о правке держится: в макете дольше обычного тоста. */
export const REVIEW_TOAST_MS = 6000;

function messageAfter(editor: Editor, verdict: ReviewVerdict): string {
  if (agentChangeIds(editor.state.doc).length) {
    return singleDecisionMessage(verdict);
  }
  const decisions = agentReviewKey.getState(editor.state)?.decisions ?? {};
  const accepted = Object.values(decisions).filter(
    (item) => item === "ok"
  ).length;
  return finishedFileMessage(accepted, Object.keys(decisions).length);
}

/** Принять или отклонить правку и показать локальное уведомление с отменой. */
export function useAgentReviewActions(editor: Editor) {
  const showToast = useDocumentStore((state) => state.showToast);

  function notify(text: string) {
    showToast(text, {
      ms: REVIEW_TOAST_MS,
      action: {
        label: "Отменить",
        // Снимок вердикта, а не шаг истории: набор за эти секунды остаётся.
        run: () => {
          editor.commands.revertAgentVerdict();
        },
      },
    });
  }

  return {
    accept(id: string) {
      if (!editor.commands.acceptAgentChange(id)) return;
      notify(messageAfter(editor, "ok"));
    },
    reject(id: string) {
      if (!editor.commands.rejectAgentChange(id)) return;
      notify(messageAfter(editor, "no"));
    },
    acceptAll() {
      const count = agentChangeIds(editor.state.doc).length;
      if (!count || !editor.commands.acceptAllAgentChanges()) return;
      notify(bulkDecisionMessage("ok", count));
    },
    rejectAll() {
      const count = agentChangeIds(editor.state.doc).length;
      if (!count || !editor.commands.rejectAllAgentChanges()) return;
      notify(bulkDecisionMessage("no", count));
    },
  };
}
