import { create } from "zustand";

const PENDING_CHAT_PREFIX = "chat-pending-";
const PENDING_CHAT_RE = /^chat-pending-\d+$/;

let pendingChatSeq = 0;

/** Возвращает следующий оптимистичный идентификатор чата без сдвига счётчика (для prefetch). */
export function peekNextPendingChatId(): string {
  return `${PENDING_CHAT_PREFIX}${pendingChatSeq + 1}`;
}

/** Выделяет новый оптимистичный идентификатор чата для мгновенного перехода. */
export function allocatePendingChatId(): string {
  pendingChatSeq += 1;
  const id = `${PENDING_CHAT_PREFIX}${pendingChatSeq}`;
  usePendingChatStore.getState().setLatestPendingChatId(id);
  return id;
}

/** Проверяет, является ли идентификатор временным оптимистичным ID ещё не созданного чата. */
export function isPendingChatId(chatId: string): boolean {
  return PENDING_CHAT_RE.test(chatId);
}

/** Сбрасывает счётчик временных ID (используется в модульных тестах). */
export function resetPendingChatSeq(): void {
  pendingChatSeq = 0;
}

export interface ActiveChatStreamHandle {
  abort: () => void;
  messageId: string | null;
}

interface PendingChatStoreState {
  /** Отображение временного ID (`chat-pending-N`) в реальный UUID сервера. */
  resolvedIds: Record<string, string>;
  /** Последний выделенный оптимистичный ID для мгновенного рендера `loading.tsx` на первом кадре. */
  latestPendingChatId: string | null;
  /** Активные фоновые стримы (начатые до или сразу после создания чата). */
  activeStreams: Record<string, ActiveChatStreamHandle>;
  setLatestPendingChatId: (chatId: string | null) => void;
  resolveChatId: (tempId: string, serverChatId: string) => void;
  registerStream: (chatId: string, abort: () => void) => void;
  setStreamMessageId: (chatId: string, messageId: string) => void;
  migrateStream: (tempId: string, serverChatId: string) => void;
  unregisterStream: (chatId: string) => void;
  cancelActiveStream: (chatId: string) => string | null;
  reset: () => void;
}

/**
 * Координатор оптимистичных переходов при создании нового чата:
 * связывает временный маршрут `/chats/chat-pending-N` с серверным UUID без перемонтирования
 * и хранит хендлы активного стрима для кнопки «Остановить».
 */
export const usePendingChatStore = create<PendingChatStoreState>()(
  (set, get) => ({
    resolvedIds: {},
    latestPendingChatId: null,
    activeStreams: {},

    setLatestPendingChatId: (chatId) => set({ latestPendingChatId: chatId }),

    resolveChatId: (tempId, serverChatId) =>
      set((state) => ({
        resolvedIds: {
          ...state.resolvedIds,
          [tempId]: serverChatId,
        },
        latestPendingChatId:
          state.latestPendingChatId === tempId
            ? serverChatId
            : state.latestPendingChatId,
      })),

    registerStream: (chatId, abort) =>
      set((state) => ({
        activeStreams: {
          ...state.activeStreams,
          [chatId]: { abort, messageId: null },
        },
      })),

    setStreamMessageId: (chatId, messageId) =>
      set((state) => {
        const existing = state.activeStreams[chatId];
        if (!existing) return state;
        return {
          activeStreams: {
            ...state.activeStreams,
            [chatId]: { ...existing, messageId },
          },
        };
      }),

    migrateStream: (tempId, serverChatId) =>
      set((state) => {
        const existing = state.activeStreams[tempId];
        if (!existing) return state;
        const nextStreams = { ...state.activeStreams };
        delete nextStreams[tempId];
        nextStreams[serverChatId] = existing;
        return { activeStreams: nextStreams };
      }),

    unregisterStream: (chatId) =>
      set((state) => {
        if (!(chatId in state.activeStreams)) return state;
        const nextStreams = { ...state.activeStreams };
        delete nextStreams[chatId];
        return { activeStreams: nextStreams };
      }),

    cancelActiveStream: (chatId) => {
      const handle = get().activeStreams[chatId];
      if (!handle) return null;
      handle.abort();
      set((state) => {
        const nextStreams = { ...state.activeStreams };
        delete nextStreams[chatId];
        return { activeStreams: nextStreams };
      });
      return handle.messageId;
    },

    reset: () =>
      set({ resolvedIds: {}, latestPendingChatId: null, activeStreams: {} }),
  })
);
