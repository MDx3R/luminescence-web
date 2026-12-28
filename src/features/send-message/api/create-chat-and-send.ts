import type { QueryClient } from "@tanstack/react-query";

import {
  allocatePendingChatId,
  chatKeys,
  createChatRemote,
  generateMockReply,
  replaceChatIdInList,
  replaceMessageInChat,
  sendAndStreamReplyIntoCache,
  toChatSummary,
  upsertChatSummary,
  usePendingChatStore,
  type AssistantMessage,
  type ChatSummary,
  type ChatThread,
  type MessageMention,
  type UserMessageSegment,
} from "@/entities/chat";
import {
  addChatToFolder,
  createFolderChatRemote,
  folderKeys,
  replaceChatIdInTree,
  type FolderTree,
} from "@/entities/folder";
import { homeQueries, type HomeFeed } from "@/entities/home";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import type { TileTone } from "@/shared/ui/tile";

export interface StartOptimisticChatOptions {
  queryClient: QueryClient;
  title: string;
  prompt: string;
  folderId: string | null;
  folderName?: string;
  agentId: string;
  agentName: string;
  agentInitial: string;
  agentTone: TileTone;
  modelOverride?: string | null;
  modelLabel?: string;
  allLibrary?: boolean;
  sourceIds?: readonly string[];
  mentions?: readonly MessageMention[];
  userSegments?: readonly UserMessageSegment[];
  /** Мгновенный переход на `/chats/<tempId>` (router.push или router.replace). */
  navigate: (href: ReturnType<typeof routes.chat>) => void;
  /** Колбэк уведомления об ошибке создания чата на сервере. */
  onError?: (message: string) => void;
  /** Текст ошибки по умолчанию при сбое `POST /chats`. */
  errorFallback?: string;
}

function migrateOptimisticChatCaches(params: {
  queryClient: QueryClient;
  tempId: string;
  serverChatId: string;
  folderId: string | null;
}): void {
  const { queryClient, tempId, serverChatId, folderId } = params;

  const existing = queryClient.getQueryData<ChatThread>(
    chatKeys.detail(tempId)
  );
  if (existing) {
    queryClient.setQueryData<ChatThread>(chatKeys.detail(serverChatId), {
      ...existing,
      id: serverChatId,
    });
  }

  queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
    list ? replaceChatIdInList(list, tempId, serverChatId) : list
  );
  if (folderId) {
    queryClient.setQueryData<ChatSummary[]>(
      chatKeys.byFolder(folderId),
      (list) => (list ? replaceChatIdInList(list, tempId, serverChatId) : list)
    );
  }
  queryClient.setQueryData<FolderTree>(folderKeys.tree(), (tree) =>
    tree ? replaceChatIdInTree(tree, tempId, serverChatId) : tree
  );
  queryClient.setQueryData<HomeFeed>(homeQueries.feed().queryKey, (current) => {
    if (!current) return current;
    const seen = new Set<string>();
    const recent: HomeFeed["recent"] = [];
    for (const item of current.recent) {
      const nextId = item.id === tempId ? serverChatId : item.id;
      if (seen.has(nextId)) continue;
      seen.add(nextId);
      recent.push(
        item.id === tempId
          ? { ...item, id: serverChatId, href: routes.chat(serverChatId) }
          : item
      );
    }
    return { ...current, recent };
  });
}

function markOptimisticAssistantError(params: {
  queryClient: QueryClient;
  chatId: string;
  assistantId: string;
  folderId: string | null;
  errorText: string;
}): void {
  const { queryClient, chatId, assistantId, folderId, errorText } = params;
  queryClient.setQueryData<ChatThread>(chatKeys.detail(chatId), (current) => {
    if (!current) return current;
    const updated: ChatThread = {
      ...replaceMessageInChat(current, assistantId, (msg) =>
        msg.role === "assistant"
          ? {
              ...msg,
              status: "error",
              trace: undefined,
              errorText,
            }
          : msg
      ),
      status: "error",
      updatedAt: getNow(),
    };
    const summary = toChatSummary(updated);
    queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
      list ? upsertChatSummary(list, summary) : list
    );
    if (folderId) {
      queryClient.setQueryData<ChatSummary[]>(
        chatKeys.byFolder(folderId),
        (list) => (list ? upsertChatSummary(list, summary) : list)
      );
    }
    return updated;
  });
}

/**
 * Мгновенно создаёт оптимистичный чат в кэше и переходит на `/chats/chat-pending-N`
 * с уже отправленным сообщением пользователя и живой заготовкой ответа ассистента.
 *
 * В фоне создаёт чат на сервере, незаметно мигрирует кэши и URL на реальный UUID
 * (`window.history.replaceState`, без перезагрузки и перемонтирования экрана),
 * а затем стримит ответ SSE прямо в ту же карточку сообщения.
 */
export function startOptimisticChatAndSend(
  options: StartOptimisticChatOptions
): string {
  const {
    queryClient,
    title,
    prompt,
    folderId,
    folderName,
    agentId,
    agentName,
    agentInitial,
    agentTone,
    modelOverride = null,
    modelLabel,
    allLibrary = false,
    sourceIds,
    mentions = [],
    userSegments,
    navigate,
    onError,
    errorFallback = "Не удалось создать чат",
  } = options;

  const createdAt = getNow();
  const tempId = allocatePendingChatId();
  const tempUserId = `${tempId}-user-1`;
  const tempAssistantId = `${tempId}-assistant-1`;

  const placeholderAssistant: AssistantMessage = {
    id: tempAssistantId,
    role: "assistant",
    createdAt,
    status: "writing",
    head: {
      agentId,
      name: agentName,
      initial: agentInitial,
      tone: agentTone,
      meta: modelLabel,
    },
    trace: {
      label: "Подготовка ответа…",
      working: true,
      steps: [],
    },
    blocks: [],
  };

  const optimisticThread: ChatThread = {
    id: tempId,
    title,
    folderId,
    agentId,
    sourceIds: sourceIds ? [...sourceIds] : undefined,
    modelOverride,
    status: "working",
    updatedAt: createdAt,
    temporaryPermissions: [],
    messages: [
      {
        id: tempUserId,
        role: "user",
        createdAt,
        text: prompt,
        segments: userSegments ? [...userSegments] : undefined,
      },
      placeholderAssistant,
    ],
  };

  const summary = toChatSummary(optimisticThread);
  queryClient.setQueryData<ChatThread>(
    chatKeys.detail(tempId),
    optimisticThread
  );
  queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
    upsertChatSummary(list ?? [], summary)
  );
  if (folderId) {
    queryClient.setQueryData<ChatSummary[]>(
      chatKeys.byFolder(folderId),
      (list) => upsertChatSummary(list ?? [], summary)
    );
  }
  queryClient.setQueryData<FolderTree>(folderKeys.tree(), (tree) =>
    tree
      ? addChatToFolder(tree, folderId, {
          kind: "chat",
          id: tempId,
          name: title,
          status: "running",
          lastActivityAt: createdAt,
        })
      : tree
  );
  if (folderName !== undefined) {
    queryClient.setQueryData<HomeFeed>(
      homeQueries.feed().queryKey,
      (current) =>
        current
          ? {
              ...current,
              recent: [
                {
                  id: tempId,
                  kind: "chat",
                  title,
                  folderId: folderId ?? "loose",
                  folderName,
                  when: "сейчас",
                  href: routes.chat(tempId),
                  status: "working",
                  statusTip: "Отвечает",
                },
                ...current.recent.filter((item) => item.id !== tempId),
              ],
            }
          : current
    );
  }

  // Мгновенный переход на экран чата ДО сетевых запросов.
  navigate(routes.chat(tempId));

  const controller = new AbortController();
  const pendingStore = usePendingChatStore.getState();
  pendingStore.registerStream(tempId, () => controller.abort());

  if (isApiEnabled()) {
    const remoteAgentId = isUuid(agentId) ? agentId : null;
    const remoteSourceIds = sourceIds?.filter(isUuid);
    const createPromise =
      folderId && isUuid(folderId)
        ? createFolderChatRemote(folderId, {
            title,
            agent_id: remoteAgentId,
            model_override: modelOverride,
            all_library: allLibrary,
            source_ids:
              remoteSourceIds && remoteSourceIds.length > 0
                ? remoteSourceIds
                : undefined,
          })
        : createChatRemote({
            title,
            agent_id: remoteAgentId,
            model_override: modelOverride,
            all_library: allLibrary,
            source_ids:
              remoteSourceIds && remoteSourceIds.length > 0
                ? remoteSourceIds
                : undefined,
          });

    void (async () => {
      let activeChatId = tempId;
      try {
        const { chat_id: serverChatId } = await createPromise;
        activeChatId = serverChatId;

        void queryClient.cancelQueries({
          queryKey: chatKeys.detail(serverChatId),
        });
        migrateOptimisticChatCaches({
          queryClient,
          tempId,
          serverChatId,
          folderId,
        });
        usePendingChatStore.getState().migrateStream(tempId, serverChatId);
        usePendingChatStore.getState().resolveChatId(tempId, serverChatId);

        if (
          typeof window !== "undefined" &&
          window.location.pathname === routes.chat(tempId)
        ) {
          window.history.replaceState(null, "", routes.chat(serverChatId));
        }

        if (controller.signal.aborted) {
          markOptimisticAssistantError({
            queryClient,
            chatId: serverChatId,
            assistantId: tempAssistantId,
            folderId,
            errorText: "Генерация остановлена",
          });
          return;
        }

        await sendAndStreamReplyIntoCache({
          queryClient,
          chatId: serverChatId,
          content: prompt,
          agentId,
          agentName,
          agentInitial,
          agentTone,
          modelLabel,
          signal: controller.signal,
          existingUserId: tempUserId,
          existingAssistantId: tempAssistantId,
          onCancelableMessageId: (messageId) => {
            usePendingChatStore
              .getState()
              .setStreamMessageId(serverChatId, messageId);
          },
        });
      } catch (error: unknown) {
        if (
          (error instanceof DOMException || error instanceof Error) &&
          error.name === "AbortError"
        ) {
          return;
        }
        const message = error instanceof Error ? error.message : errorFallback;
        // Если сбой произошёл до sendAndStreamReplyIntoCache (на POST /chats),
        // переводим оптимистичную заготовку в состояние ошибки.
        if (activeChatId === tempId) {
          markOptimisticAssistantError({
            queryClient,
            chatId: tempId,
            assistantId: tempAssistantId,
            folderId,
            errorText: message,
          });
        }
        onError?.(message);
      } finally {
        usePendingChatStore.getState().unregisterStream(tempId);
        usePendingChatStore.getState().unregisterStream(activeChatId);
      }
    })();

    return tempId;
  }

  void generateMockReply({
    replyId: tempAssistantId,
    prompt,
    mentions,
    modelLabel: modelLabel ?? "Sonnet 5.5",
    agentName,
    agentInitial,
    agentTone,
  })
    .then((reply) => {
      if (controller.signal.aborted) return;
      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(tempId),
        (current) => {
          if (!current) return current;
          const updated: ChatThread = {
            ...replaceMessageInChat(current, tempAssistantId, () => reply),
            status: "idle",
            updatedAt: reply.createdAt,
          };
          const updatedSummary = toChatSummary(updated);
          queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
            list ? upsertChatSummary(list, updatedSummary) : list
          );
          if (updated.folderId) {
            queryClient.setQueryData<ChatSummary[]>(
              chatKeys.byFolder(updated.folderId),
              (list) => (list ? upsertChatSummary(list, updatedSummary) : list)
            );
          }
          return updated;
        }
      );
    })
    .finally(() => {
      usePendingChatStore.getState().unregisterStream(tempId);
    });

  return tempId;
}
