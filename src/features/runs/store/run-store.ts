import { createStore } from "zustand";

import type { ModelChoice } from "@/features/models/catalog";
import type { FeedAnchor } from "@/features/runs/anchors";
import { type RunContext, createRunState } from "@/features/runs/context";
import type { RunState } from "@/features/runs/model";
import { sendToOrchestrator } from "@/features/runs/orchestrator";
import * as progress from "@/features/runs/progress";

export type RunPanelTab = "map" | "files";

/** Переход к месту в ленте с подсветкой; nonce различает повторные переходы. */
export type FeedFocus = { anchor: FeedAnchor; nonce: number };

export type RunStoreState = {
  context: RunContext;
  run: RunState;
  draft: string;
  /** Шаг, история агента которого открыта вместо ленты. */
  historyStepId: string | null;
  focus: FeedFocus | null;
  toast: { id: number; text: string } | null;
  /** Список агентов над полем ввода раскрыт. */
  agentsOpen: boolean;
  /** В списке видны и агенты, которые уже закончили. */
  showRecent: boolean;
  panelOpen: boolean;
  panelTab: RunPanelTab;
  overviewOpen: boolean;
  /** Модель оркестратора в этом чате; по умолчанию — из настроек графа. */
  model: ModelChoice;

  setDraft: (draft: string) => void;
  /** Дописывает в черновик: распознанную речь или «@» для обращения к агенту. */
  appendToDraft: (text: string, separator?: string) => void;
  /** Отправляет черновик оркестратору. */
  send: () => void;
  /** Отправляет готовый текст, не трогая черновик: «Что дальше». */
  sendMessage: (text: string) => void;
  completeStep: (stepId: string) => void;
  decideHilt: (visitId: string, choiceIndex: number, note: string) => void;
  answerQuestion: (stepId: string, answer: string) => void;
  stopStep: (stepId: string) => void;
  togglePause: () => void;
  stopRun: () => void;
  runPlan: (planId: string) => void;
  /** «Изменить»: запрос возвращается в поле ввода. */
  editPlan: (planId: string) => void;
  cancelPlan: (planId: string) => void;
  resolveConfirm: (confirmId: string, accepted: boolean) => void;
  openHistory: (stepId: string) => void;
  closeHistory: () => void;
  /** Показывает место в ленте: закрывает историю и окно графа. */
  focusFeed: (anchor: FeedAnchor) => void;
  clearFocus: (nonce: number) => void;
  showToast: (text: string) => void;
  dismissToast: (id: number) => void;
  toggleAgents: () => void;
  toggleRecent: () => void;
  togglePanel: () => void;
  setPanelTab: (tab: RunPanelTab) => void;
  setOverviewOpen: (open: boolean) => void;
  setModel: (model: ModelChoice) => void;
};

export type RunStore = ReturnType<typeof createRunStore>;

/** Ответ оркестратора в уведомлении, пока открыта история агента. */
const TOAST_REPLY_LENGTH = 90;

function shorten(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

/** Пробел между частями нужен, только если черновик не кончается пробелом. */
function joinDraft(draft: string, text: string, separator: string): string {
  if (draft.trim() === "") return text;
  return /\s$/.test(draft) ? draft + text : draft + separator + text;
}

let sequence = 0;

export function createRunStore(context: RunContext) {
  return createStore<RunStoreState>()((set, get) => {
    /** Шаг хода запуска: чистая функция над состоянием запуска. */
    const advance = (update: (run: RunState) => RunState) =>
      set((state) => ({ run: update(state.run) }));

    /** Сообщение оркестратору; patch применяется, только если оно принято. */
    const deliver = (text: string, patch: Partial<RunStoreState>) => {
      const { run, historyStepId, showToast } = get();
      const turn = sendToOrchestrator(context, run, text, historyStepId);
      if (turn.state === run) return;
      // Карточка плана или подтверждения видна только в ленте.
      set({
        ...patch,
        run: turn.state,
        historyStepId: turn.reply === null ? null : historyStepId,
      });
      if (turn.reply && historyStepId) {
        showToast(`Оркестратор: ${shorten(turn.reply, TOAST_REPLY_LENGTH)}`);
      }
    };

    return {
      context,
      run: createRunState(context),
      draft: context.chat.draft ?? "",
      historyStepId: null,
      focus: null,
      toast: null,
      agentsOpen: false,
      showRecent: false,
      panelOpen: true,
      panelTab: "map",
      overviewOpen: false,
      model: context.chat.orchestrator.model,

      setDraft: (draft) => set({ draft }),
      appendToDraft: (text, separator = " ") =>
        set((state) => ({ draft: joinDraft(state.draft, text, separator) })),
      send: () => deliver(get().draft, { draft: "" }),
      sendMessage: (text) => deliver(text, {}),
      completeStep: (stepId) =>
        advance((run) => progress.completeStep(context, run, stepId)),
      decideHilt: (visitId, choiceIndex, note) =>
        advance((run) =>
          progress.decideHilt(context, run, visitId, choiceIndex, note.trim())
        ),
      answerQuestion: (stepId, answer) =>
        advance((run) => progress.answerQuestion(run, stepId, answer)),
      stopStep: (stepId) =>
        advance((run) => progress.stopStep(context, run, stepId)),
      togglePause: () => {
        advance(progress.togglePause);
        get().showToast(
          get().run.paused
            ? "Пауза: агенты ждут, оркестратор отвечает на вопросы"
            : "Выполнение продолжено"
        );
      },
      stopRun: () =>
        set((state) => ({
          run: progress.stopRun(state.run),
          historyStepId: null,
        })),
      runPlan: (planId) =>
        advance((run) => progress.runPlan(context, run, planId)),
      editPlan: (planId) =>
        set((state) => {
          const plan = state.run.plans[planId];
          if (plan?.status !== "proposed") return state;
          return {
            run: progress.closePlan(state.run, planId, "edited"),
            draft: plan.message,
          };
        }),
      cancelPlan: (planId) =>
        advance((run) => progress.closePlan(run, planId, "cancelled")),
      resolveConfirm: (confirmId, accepted) =>
        advance((run) =>
          progress.resolveConfirm(context, run, confirmId, accepted)
        ),
      openHistory: (stepId) =>
        set({ historyStepId: stepId, overviewOpen: false, agentsOpen: false }),
      closeHistory: () => set({ historyStepId: null }),
      focusFeed: (anchor) =>
        set({
          historyStepId: null,
          overviewOpen: false,
          focus: { anchor, nonce: ++sequence },
        }),
      clearFocus: (nonce) =>
        set((state) =>
          state.focus?.nonce === nonce ? { focus: null } : state
        ),
      showToast: (text) => set({ toast: { id: ++sequence, text } }),
      dismissToast: (id) =>
        set((state) => (state.toast?.id === id ? { toast: null } : state)),
      toggleAgents: () => set((state) => ({ agentsOpen: !state.agentsOpen })),
      toggleRecent: () =>
        set((state) => ({
          showRecent: !state.showRecent,
          agentsOpen: !state.showRecent || state.agentsOpen,
        })),
      togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),
      setPanelTab: (tab) => set({ panelTab: tab, panelOpen: true }),
      setOverviewOpen: (open) => set({ overviewOpen: open }),
      setModel: (model) => set({ model }),
    };
  });
}
