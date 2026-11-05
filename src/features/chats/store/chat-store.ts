import { createStore } from "zustand";

import {
  type ChatAssistant,
  type ChatAssistantPatch,
  assistantFromPreset,
} from "@/features/chats/assistant";
import type { ChatMessage, ChatTranscript } from "@/features/chats/model";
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
import { mockAssistantReply } from "@/mocks/chats/reply";

export type ChatPanelTab = "map" | "assistant";

export type ChatState = {
  messages: ChatMessage[];
  assistant: ChatAssistant;
  sources: SourceSelection;
  attachedSourceIds: string[];
  draft: string;
  panelOpen: boolean;
  panelTab: ChatPanelTab;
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
  /** Карта переключается на ответ, если она открыта. */
  setMapMessage: (messageId: string) => void;
  /** Открывает карту запроса на ответе. */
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
    draft: "",
    panelOpen: false,
    panelTab: "assistant",
    mapMessageId: firstAnswer?.id ?? null,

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
    setMapMessage: (messageId) => set({ mapMessageId: messageId }),
    showOnMap: (messageId) =>
      set({ mapMessageId: messageId, panelOpen: true, panelTab: "map" }),
  }));
}
