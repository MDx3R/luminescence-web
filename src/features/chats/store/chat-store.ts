import { createStore } from "zustand";

import {
  type AskState,
  initialAskState,
  mockedQuestionFollowUp,
  questionAsks,
  questionsSettled,
  reopenQuestion,
} from "@/features/chats/asks";
import {
  type ChatAssistant,
  type ChatAssistantPatch,
  assistantFromPreset,
} from "@/features/chats/assistant";
import type {
  ChatMessage,
  ChatTranscript,
  ComposerEdits,
  ComposerWorker,
  PresentedAgent,
} from "@/features/chats/model";
import type { ModelChoice } from "@/features/models/catalog";
import type { Preset } from "@/features/presets/model";
import type { AssistantToolId } from "@/features/presets/tools";
import type { SourceSelection } from "@/features/sources/model";
import {
  type SelectionItem,
  clearSelection,
  toggleSelectionItem,
} from "@/features/sources/selection";
import { toggleValue } from "@/lib/toggle";
import { mockAssistantReply, mockFollowUp } from "@/mocks/chats/reply";

/** Вкладки колонки настроек. Карты запроса в колонке больше нет. */
export type ChatPanelTab = "model" | "know";

export type ChatState = {
  messages: ChatMessage[];
  assistant: ChatAssistant;
  sources: SourceSelection;
  attachedSourceIds: string[];
  composerWorker: ComposerWorker | null;
  composerEdits: ComposerEdits | null;
  draft: string;
  panelOpen: boolean;
  panelTab: ChatPanelTab;
  /** «Параметры генерации» в колонке настроек. В кадре свёрнуты. */
  generationOpen: boolean;
  /** Ответ, ход которого показывает карта запроса. */
  mapMessageId: string | null;

  setDraft: (draft: string) => void;
  /**
   * Дописывает текст в конец черновика: распознанная речь или вопрос из
   * «Что дальше». Пустой черновик просто заменяется.
   */
  appendToDraft: (text: string) => void;
  send: () => void;
  /** Начинает ассистента заново с пресета: правки сбрасываются. */
  applyPreset: (preset: Preset) => void;
  updateAssistant: (patch: ChatAssistantPatch) => void;
  toggleTool: (tool: AssistantToolId) => void;
  setSourceMode: (mode: SourceSelection["mode"]) => void;
  toggleSelectionItem: (item: SelectionItem) => void;
  clearSelection: () => void;
  togglePanel: () => void;
  openPanel: (tab: ChatPanelTab) => void;
  setPanelTab: (tab: ChatPanelTab) => void;
  toggleGeneration: () => void;
  /** Карта переключается на ответ, если она открыта. */
  setMapMessage: (messageId: string) => void;
  /** Подпись мок-ответа после вопроса агента. */
  answerFace?: PresentedAgent;
  /** Подтверждение и вопрос агента. Карточка занимает место поля ввода. */
  asks: AskState;
  setAsks: (asks: AskState) => void;
  /** Снова открывает вопрос на месте поля и убирает прежний ответ из ленты. */
  editQuestion: (index: number) => void;
  /** Запоминает ответ, чей ход смотрят. Колонку настроек не открывает. */
  showOnMap: (messageId: string) => void;
};

export type ChatStore = ReturnType<typeof createChatStore>;

/** Пробел между частями нужен, только если черновик не кончается пробелом. */
function joinDraft(draft: string, text: string): string {
  if (draft.trim() === "") return text;
  return /\s$/.test(draft) ? draft + text : `${draft} ${text}`;
}

export function createChatStore(
  transcript: ChatTranscript,
  preset: Preset,
  model?: ModelChoice
) {
  // Настройки чата скрыты, пока их не откроют. Карта помнит первый ответ.
  const firstAnswer = transcript.messages.find(
    (message) => message.role === "assistant"
  );
  const assistant = assistantFromPreset(preset);

  return createStore<ChatState>()((set) => ({
    messages: transcript.messages,
    assistant: model ? { ...assistant, model } : assistant,
    sources: transcript.sources,
    attachedSourceIds: transcript.attachedSourceIds,
    composerWorker: transcript.composerWorker ?? null,
    composerEdits: transcript.composerEdits ?? null,
    draft: "",
    panelOpen: false,
    panelTab: "model",
    generationOpen: false,
    mapMessageId: firstAnswer?.id ?? null,
    answerFace: answerFaceOf(transcript),
    asks: initialAskState(transcript),

    setDraft: (draft) => set({ draft }),
    appendToDraft: (text) =>
      set((state) => ({ draft: joinDraft(state.draft, text) })),
    send: () =>
      set((state) => {
        const text = state.draft.trim();
        if (!text) return state;
        return {
          draft: "",
          messages: [
            ...state.messages,
            { role: "user", id: crypto.randomUUID(), text },
            mockAssistantReply(text, {
              id: crypto.randomUUID(),
              modelChoice: state.assistant.model,
            }),
          ],
        };
      }),
    applyPreset: (preset) => set({ assistant: assistantFromPreset(preset) }),
    updateAssistant: (patch) =>
      set((state) => ({ assistant: { ...state.assistant, ...patch } })),
    toggleTool: (tool) =>
      set((state) => ({
        assistant: {
          ...state.assistant,
          disabledTools: toggleValue(state.assistant.disabledTools, tool),
        },
      })),
    setSourceMode: (mode) =>
      set((state) => ({ sources: { ...state.sources, mode } })),
    toggleSelectionItem: (item) =>
      set((state) => ({ sources: toggleSelectionItem(state.sources, item) })),
    clearSelection: () =>
      set((state) => ({ sources: clearSelection(state.sources) })),
    togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),
    openPanel: (tab) => set({ panelOpen: true, panelTab: tab }),
    setPanelTab: (tab) => set({ panelTab: tab }),
    toggleGeneration: () =>
      set((state) => ({ generationOpen: !state.generationOpen })),
    setMapMessage: (messageId) => set({ mapMessageId: messageId }),
    // Ход ответа виден в ленте, поэтому карта не открывает колонку настроек.
    showOnMap: (messageId) => set({ mapMessageId: messageId }),
    setAsks: (asks) => set((state) => applyAsks(state, asks)),
    editQuestion: (index) =>
      set((state) => {
        const asks = reopenQuestion(state.asks, index);
        if (asks === state.asks) return state;
        return { asks, messages: dropPostedAsk(state.messages) };
      }),
  }));
}

function answerFaceOf(transcript: ChatTranscript): PresentedAgent | undefined {
  for (const message of transcript.messages) {
    if (message.role === "assistant" && message.presentedAs) {
      return message.presentedAs;
    }
  }
  return undefined;
}

/** Закрытый вопрос пишет ответ человека и мок-реплику. Модель не вызывается. */
function applyAsks(
  state: ChatState,
  asks: AskState
): Pick<ChatState, "asks" | "messages"> {
  if (!(state.asks.asking && questionsSettled(asks))) {
    return { asks, messages: state.messages };
  }
  const posted = questionAsks(asks);
  return {
    asks,
    messages: [
      ...state.messages,
      {
        role: "user",
        id: crypto.randomUUID(),
        text: posted
          .map((item) => (item.skipped ? "Пропущено" : item.text))
          .join("\n"),
        asks: posted,
      },
      mockFollowUp(
        mockedQuestionFollowUp(asks.answers, asks.edited),
        crypto.randomUUID(),
        state.answerFace
      ),
    ],
  };
}

function dropPostedAsk(messages: ChatMessage[]): ChatMessage[] {
  let index = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i];
    if (message?.role === "user" && message.asks) {
      index = i;
      break;
    }
  }
  if (index < 0) return messages;
  const next = messages[index + 1];
  const end = next?.role === "assistant" ? index + 2 : index + 1;
  return [...messages.slice(0, index), ...messages.slice(end)];
}
