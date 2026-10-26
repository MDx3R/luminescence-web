import { createStore } from "zustand";

import {
  type ChatAssistant,
  type ChatAssistantPatch,
  assistantFromPreset,
} from "@/features/chats/assistant";
import type {
  ChatMessage,
  ChatTranscript,
  SourceSelection,
} from "@/features/chats/model";
import type { Preset } from "@/features/presets/model";
import type { AssistantToolId } from "@/features/presets/tools";

export type ChatPanelTab = "map" | "assistant";

/** Пункт выбора источников: область, тег или отдельный документ. */
export type SelectionItem =
  | { kind: "scope"; id: string }
  | { kind: "tag"; tag: string }
  | { kind: "source"; id: string };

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

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function toggleItem(
  selection: SourceSelection,
  item: SelectionItem
): SourceSelection {
  switch (item.kind) {
    case "scope":
      return { ...selection, scopeIds: toggle(selection.scopeIds, item.id) };
    case "tag":
      return { ...selection, tags: toggle(selection.tags, item.tag) };
    case "source":
      return { ...selection, sourceIds: toggle(selection.sourceIds, item.id) };
  }
}

/** Пробел между частями нужен, только если черновик не кончается пробелом. */
function joinDraft(draft: string, text: string): string {
  if (draft.trim() === "") return text;
  return /\s$/.test(draft) ? draft + text : `${draft} ${text}`;
}

export function createChatStore(transcript: ChatTranscript, preset: Preset) {
  // Как в макете: карта открыта на первом ответе чата.
  const firstAnswer = transcript.messages.find(
    (message) => message.role === "assistant"
  );

  return createStore<ChatState>()((set) => ({
    messages: transcript.messages,
    assistant: assistantFromPreset(preset),
    sources: transcript.sources,
    attachedSourceIds: transcript.attachedSourceIds,
    draft: "",
    panelOpen: true,
    panelTab: "map",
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
          disabledTools: toggle(state.assistant.disabledTools, tool),
        },
      })),
    setSourceMode: (mode) =>
      set((state) => ({ sources: { ...state.sources, mode } })),
    toggleSelectionItem: (item) =>
      set((state) => ({ sources: toggleItem(state.sources, item) })),
    clearSelection: () =>
      set((state) => ({
        sources: { ...state.sources, scopeIds: [], tags: [], sourceIds: [] },
      })),
    togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),
    openPanel: (tab) => set({ panelOpen: true, panelTab: tab }),
    setPanelTab: (tab) => set({ panelTab: tab }),
    setMapMessage: (messageId) => set({ mapMessageId: messageId }),
    showOnMap: (messageId) =>
      set({ mapMessageId: messageId, panelOpen: true, panelTab: "map" }),
  }));
}
