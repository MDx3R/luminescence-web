import { create } from "zustand";

import type { MessageMention } from "@/entities/chat";

export type ComposerPickerKind =
  "none" | "source" | "agent" | "model" | "mention-source" | "mention-agent";

export interface ComposerRecordingState {
  active: boolean;
  elapsedSeconds: number;
}

export interface ChatComposerDraft {
  text: string;
  mentions: MessageMention[];
  /** При true чат ищет по всей библиотеке (чип «Вся библиотека ×»). */
  allLibrary: boolean;
  /** Выбранный оркестратор для черновика (до отправки / при создании чата). */
  selectedAgentId: string | null;
  /** Переопределение модели в черновике: null = «По агенту». */
  modelOverride: string | null;
  activePicker: ComposerPickerKind;
  recording: ComposerRecordingState;
}

export const DEFAULT_CHAT_DRAFT: ChatComposerDraft = {
  text: "",
  mentions: [],
  allLibrary: false,
  selectedAgentId: null,
  modelOverride: null,
  activePicker: "none",
  recording: { active: false, elapsedSeconds: 0 },
};

function mentionKey(mention: MessageMention): string {
  switch (mention.kind) {
    case "agent":
      return `agent:${mention.agentId}`;
    case "document":
      return `document:${mention.documentId}`;
    case "source":
      return `source:${mention.sourceId}`;
  }
}

export function formatRecordingDuration(elapsedSeconds: number): string {
  const safe = Math.max(0, Math.floor(elapsedSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export interface ComposerStoreState {
  drafts: Record<string, ChatComposerDraft>;
  setText: (chatId: string, text: string) => void;
  addMention: (chatId: string, mention: MessageMention) => void;
  removeMention: (chatId: string, mention: MessageMention) => void;
  setAllLibrary: (chatId: string, enabled: boolean) => void;
  setSelectedAgentId: (chatId: string, agentId: string | null) => void;
  setModelOverride: (chatId: string, modelId: string | null) => void;
  resetModelOverride: (chatId: string) => void;
  setActivePicker: (chatId: string, picker: ComposerPickerKind) => void;
  toggleRecording: (chatId: string) => void;
  tickRecording: (chatId: string) => void;
  cancelRecording: (chatId: string) => void;
  clearDraftAfterSend: (chatId: string) => void;
  resetStore: () => void;
}

function updateDraft(
  drafts: Record<string, ChatComposerDraft>,
  chatId: string,
  updater: (draft: ChatComposerDraft) => ChatComposerDraft
): Record<string, ChatComposerDraft> {
  const current = drafts[chatId] ?? DEFAULT_CHAT_DRAFT;
  const next = updater(current);
  if (next === current) return drafts;
  return { ...drafts, [chatId]: next };
}

export function getChatDraft(
  drafts: Record<string, ChatComposerDraft>,
  chatId: string
): ChatComposerDraft {
  return drafts[chatId] ?? DEFAULT_CHAT_DRAFT;
}

export const useComposerStore = create<ComposerStoreState>((set) => ({
  drafts: {},

  setText: (chatId, text) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.text === text ? draft : { ...draft, text }
      ),
    })),

  addMention: (chatId, mention) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) => {
        const key = mentionKey(mention);
        if (draft.mentions.some((item) => mentionKey(item) === key)) {
          return draft;
        }
        return { ...draft, mentions: [...draft.mentions, mention] };
      }),
    })),

  removeMention: (chatId, mention) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) => {
        const key = mentionKey(mention);
        const nextMentions = draft.mentions.filter(
          (item) => mentionKey(item) !== key
        );
        return nextMentions.length === draft.mentions.length
          ? draft
          : { ...draft, mentions: nextMentions };
      }),
    })),

  setAllLibrary: (chatId, enabled) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.allLibrary === enabled ? draft : { ...draft, allLibrary: enabled }
      ),
    })),

  setSelectedAgentId: (chatId, agentId) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.selectedAgentId === agentId
          ? draft
          : { ...draft, selectedAgentId: agentId }
      ),
    })),

  setModelOverride: (chatId, modelId) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.modelOverride === modelId
          ? draft
          : { ...draft, modelOverride: modelId }
      ),
    })),

  resetModelOverride: (chatId) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.modelOverride === null ? draft : { ...draft, modelOverride: null }
      ),
    })),

  setActivePicker: (chatId, picker) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.activePicker === picker
          ? draft
          : { ...draft, activePicker: picker }
      ),
    })),

  toggleRecording: (chatId) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) => ({
        ...draft,
        activePicker: "none",
        recording: draft.recording.active
          ? { active: false, elapsedSeconds: 0 }
          : { active: true, elapsedSeconds: 0 },
      })),
    })),

  tickRecording: (chatId) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.recording.active
          ? {
              ...draft,
              recording: {
                active: true,
                elapsedSeconds: draft.recording.elapsedSeconds + 1,
              },
            }
          : draft
      ),
    })),

  cancelRecording: (chatId) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) =>
        draft.recording.active
          ? { ...draft, recording: { active: false, elapsedSeconds: 0 } }
          : draft
      ),
    })),

  clearDraftAfterSend: (chatId) =>
    set((state) => ({
      drafts: updateDraft(state.drafts, chatId, (draft) => ({
        ...draft,
        text: "",
        mentions: [],
        activePicker: "none",
        recording: { active: false, elapsedSeconds: 0 },
      })),
    })),

  resetStore: () => set({ drafts: {} }),
}));
