import { createStore } from "zustand";

import type { ChatMessage, QuotedFragment } from "@/features/chats/model";
import type { SourceSelection } from "@/features/sources/model";
import {
  type SelectionItem,
  clearSelection,
  toggleSelectionItem,
} from "@/features/sources/selection";
import { toggleInSet } from "@/lib/toggle";

export type DocumentView = "visual" | "markdown";

/** Кнопка в уведомлении островка: «Отменить» после решения по правке. */
export type DocumentToastAction = {
  label: string;
  run: () => void;
};

/** Чат, начатый в панели: попадает в список после первого сообщения. */
export type LocalChat = { id: string; title: string };

/** Что выбрано в поле ввода панели для чата: ассистент и источники. */
export type SideChatSettings = {
  /** Ассистент, выбранный вместо ассистента чата; null — свой у чата. */
  presetId: string | null;
  sources: SourceSelection;
};

export type DocumentScreenState = {
  view: DocumentView;
  panelOpen: boolean;
  autocomplete: boolean;
  toast: {
    id: number;
    text: string;
    action?: DocumentToastAction;
    ms?: number;
  } | null;
  /** Чат в панели; null — новый чат, ещё без сообщений. */
  chatId: string | null;
  localChats: LocalChat[];
  /** Сообщения, отправленные из панели, по id чата. */
  sent: Record<string, ChatMessage[]>;
  /** Настройки поля ввода по id чата. */
  chatSettings: Record<string, SideChatSettings>;
  /** Настройки нового чата: перейдут к нему с первым сообщением. */
  draft: SideChatSettings;
  revertedEdits: ReadonlySet<string>;

  setView: (view: DocumentView) => void;
  togglePanel: () => void;
  toggleAutocomplete: () => void;
  showToast: (
    text: string,
    options?: { action?: DocumentToastAction; ms?: number }
  ) => void;
  dismissToast: (id: number) => void;
  /** null открывает новый чат. */
  selectChat: (chatId: string | null) => void;
  /** Вопрос в чат панели; в новом чате первый вопрос создаёт чат. */
  sendToChat: (text: string, quote?: QuotedFragment) => void;
  setChatPreset: (presetId: string) => void;
  setChatSourceMode: (mode: SourceSelection["mode"]) => void;
  toggleChatSource: (item: SelectionItem) => void;
  clearChatSources: () => void;
  toggleEditRevert: (editId: string) => void;
};

export type DocumentStore = ReturnType<typeof createDocumentStore>;

export type DocumentStoreInit = { chatId: string | null; panelOpen?: boolean };

const DEFAULT_SETTINGS: SideChatSettings = {
  presetId: null,
  sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
};

/** Длина названия нового чата, взятого из первого сообщения. */
const TITLE_LENGTH = 40;

/** Название нового чата: начало первого сообщения, как у чатов в списке. */
export function chatTitleFrom(text: string): string {
  const firstLine = text.trim().split("\n")[0] ?? "";
  return firstLine.length > TITLE_LENGTH
    ? `${firstLine.slice(0, TITLE_LENGTH).trimEnd()}…`
    : firstLine;
}

/** Ответ, который ещё ищет: в демо ассистент из панели не отвечает. */
function pendingAnswer(): ChatMessage {
  return {
    role: "assistant",
    id: crypto.randomUUID(),
    status: "streaming",
    modelChoice: "auto",
    model: "sonnet-5.5",
    inputTokens: 0,
    steps: [],
    blocks: [],
    hits: [],
  };
}

let toastId = 0;

export function createDocumentStore(init: DocumentStoreInit) {
  return createStore<DocumentScreenState>()((set) => {
    /** Меняет настройки открытого чата или нового, если чат не начат. */
    function updateSettings(
      update: (settings: SideChatSettings) => SideChatSettings
    ) {
      set((state) => {
        if (state.chatId === null) return { draft: update(state.draft) };
        const current = state.chatSettings[state.chatId] ?? DEFAULT_SETTINGS;
        return {
          chatSettings: {
            ...state.chatSettings,
            [state.chatId]: update(current),
          },
        };
      });
    }

    return {
      view: "visual",
      panelOpen: init.panelOpen ?? true,
      autocomplete: true,
      toast: null,
      chatId: init.chatId,
      localChats: [],
      sent: {},
      chatSettings: {},
      draft: DEFAULT_SETTINGS,
      revertedEdits: new Set(),

      setView: (view) => set({ view }),
      togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),
      toggleAutocomplete: () =>
        set((state) => ({ autocomplete: !state.autocomplete })),
      showToast: (text, options) =>
        set({
          toast: {
            id: ++toastId,
            text,
            action: options?.action,
            ms: options?.ms,
          },
        }),
      dismissToast: (id) =>
        set((state) => (state.toast?.id === id ? { toast: null } : state)),
      selectChat: (chatId) => set({ chatId, draft: DEFAULT_SETTINGS }),
      sendToChat: (text, quote) =>
        set((state) => {
          const outgoing: ChatMessage[] = [
            { role: "user", id: crypto.randomUUID(), text, quote },
            pendingAnswer(),
          ];
          if (state.chatId === null) {
            const chat = {
              id: `local-${crypto.randomUUID()}`,
              title: chatTitleFrom(text),
            };
            return {
              chatId: chat.id,
              localChats: [...state.localChats, chat],
              sent: { ...state.sent, [chat.id]: outgoing },
              chatSettings: { ...state.chatSettings, [chat.id]: state.draft },
              draft: DEFAULT_SETTINGS,
              panelOpen: init.panelOpen ?? true,
            };
          }
          return {
            panelOpen: true,
            sent: {
              ...state.sent,
              [state.chatId]: [
                ...(state.sent[state.chatId] ?? []),
                ...outgoing,
              ],
            },
          };
        }),
      setChatPreset: (presetId) =>
        updateSettings((settings) => ({ ...settings, presetId })),
      setChatSourceMode: (mode) =>
        updateSettings((settings) => ({
          ...settings,
          sources: { ...settings.sources, mode },
        })),
      toggleChatSource: (item) =>
        updateSettings((settings) => ({
          ...settings,
          sources: toggleSelectionItem(settings.sources, item),
        })),
      clearChatSources: () =>
        updateSettings((settings) => ({
          ...settings,
          sources: clearSelection(settings.sources),
        })),
      toggleEditRevert: (editId) =>
        set((state) => ({
          revertedEdits: toggleInSet(state.revertedEdits, editId),
        })),
    };
  });
}

/** Настройки поля ввода для открытого чата или для нового. */
export function selectChatSettings(
  state: DocumentScreenState
): SideChatSettings {
  if (state.chatId === null) return state.draft;
  return state.chatSettings[state.chatId] ?? DEFAULT_SETTINGS;
}
