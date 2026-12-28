import type { QueryClient } from "@tanstack/react-query";

import {
  appendAssistantMessage,
  replaceMessageInChat,
  toChatSummary,
  upsertChatSummary,
} from "@/entities/chat/model/cache";
import type {
  AssistantMessage,
  ChatSummary,
  ChatThread,
} from "@/entities/chat/model/types";
import { getNow } from "@/shared/lib/clock";
import type { TileTone } from "@/shared/ui/tile";

import {
  sendChatMessageRemote,
  streamChatMessageResponseRemote,
} from "./commands";
import { parseAssistantMarkdownBlocks } from "./mappers";
import { chatKeys } from "./queries";

let remoteStreamSeq = 0;

function nextStreamPlaceholderId(): string {
  remoteStreamSeq += 1;
  return `assistant-stream-${remoteStreamSeq}`;
}

function syncChatSummaryCaches(
  queryClient: QueryClient,
  updated: ChatThread
): void {
  const summary = toChatSummary(updated);
  queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
    list ? upsertChatSummary(list, summary) : list
  );
  if (updated.folderId) {
    queryClient.setQueryData<ChatSummary[]>(
      chatKeys.byFolder(updated.folderId),
      (list) => (list ? upsertChatSummary(list, summary) : list)
    );
  }
}

function patchAssistantMessage(
  current: ChatThread,
  previousId: string,
  nextMessage: AssistantMessage
): ChatThread {
  const replaced = replaceMessageInChat(current, previousId, () => nextMessage);
  const nextStatus =
    nextMessage.status === "writing"
      ? "working"
      : nextMessage.status === "error"
        ? "error"
        : "idle";
  return {
    ...replaced,
    status: nextStatus,
    updatedAt: getNow(),
  };
}

export interface SendAndStreamReplyOptions {
  queryClient: QueryClient;
  chatId: string;
  content: string;
  agentId?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  modelLabel?: string;
  compact?: boolean;
  signal?: AbortSignal;
  /**
   * Вызывается сразу после шага 1 (`POST /messages`) с серверным UUID сохранённого
   * сообщения пользователя — именно его принимает `POST /messages/{id}/cancel` в Luminary.
   */
  onCancelableMessageId?: (messageId: string) => void;
}

/**
 * Выполняет 2-шаговый контракт отправки сообщения в Luminary и потоково обновляет кэш TanStack Query:
 * 1) `POST /api/v1/chats/{chat_id}/messages` -> UUID сообщения пользователя;
 * 2) `POST /api/v1/chats/{chat_id}/messages/{message_id}/response` (SSE) -> потоковое заполнение ответа.
 */
export async function sendAndStreamReplyIntoCache(
  options: SendAndStreamReplyOptions
): Promise<AssistantMessage> {
  const {
    queryClient,
    chatId,
    content,
    agentId = "assistant",
    agentName = "Ассистент",
    agentInitial,
    agentTone = "accent",
    modelLabel,
    compact,
    signal,
    onCancelableMessageId,
  } = options;

  const { id: userMessageId } = await sendChatMessageRemote(chatId, content);
  onCancelableMessageId?.(userMessageId);

  let trackedAssistantId = nextStreamPlaceholderId();

  let latestAssistant: AssistantMessage = {
    id: trackedAssistantId,
    role: "assistant",
    createdAt: getNow(),
    status: "writing",
    compact,
    head: {
      agentId,
      name: agentName,
      initial:
        agentInitial ?? (agentName.trim().slice(0, 1).toUpperCase() || "А"),
      tone: agentTone,
      meta: modelLabel,
    },
    blocks: [],
  };

  queryClient.setQueryData<ChatThread>(chatKeys.detail(chatId), (current) => {
    if (!current) return current;
    const next = appendAssistantMessage(current, latestAssistant);
    syncChatSummaryCaches(queryClient, next);
    return next;
  });

  try {
    const fullText = await streamChatMessageResponseRemote(
      chatId,
      userMessageId,
      (chunk, accumulated) => {
        const nextStatus: AssistantMessage["status"] =
          chunk.state === "error" || chunk.status === "failed"
            ? "error"
            : chunk.state === "end" ||
                chunk.status === "completed" ||
                chunk.status === "cancelled"
              ? "ready"
              : "writing";

        const resolvedId = chunk.message_id || trackedAssistantId;

        const previousId = trackedAssistantId;
        latestAssistant = {
          ...latestAssistant,
          id: resolvedId,
          status: nextStatus,
          blocks: parseAssistantMarkdownBlocks(accumulated),
          errorText:
            nextStatus === "error"
              ? chunk.content || "Ошибка генерации ответа"
              : undefined,
        };
        trackedAssistantId = resolvedId;

        queryClient.setQueryData<ChatThread>(
          chatKeys.detail(chatId),
          (current) => {
            if (!current) return current;
            const next = patchAssistantMessage(
              current,
              previousId,
              latestAssistant
            );
            syncChatSummaryCaches(queryClient, next);
            return next;
          }
        );
      },
      signal
    );

    if (latestAssistant.status === "writing") {
      const previousId = trackedAssistantId;
      latestAssistant = {
        ...latestAssistant,
        status: "ready",
        blocks: parseAssistantMarkdownBlocks(fullText),
      };
      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(chatId),
        (current) => {
          if (!current) return current;
          const next = patchAssistantMessage(
            current,
            previousId,
            latestAssistant
          );
          syncChatSummaryCaches(queryClient, next);
          return next;
        }
      );
    }

    return latestAssistant;
  } catch (error) {
    // Прерывание пользователем (кнопка «Остановить») завершает текущий текст без баннера ошибки.
    if (error instanceof DOMException && error.name === "AbortError") {
      const previousId = trackedAssistantId;
      const stoppedAssistant: AssistantMessage = {
        ...latestAssistant,
        status: "ready",
      };
      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(chatId),
        (current) => {
          if (!current) return current;
          const next = patchAssistantMessage(
            current,
            previousId,
            stoppedAssistant
          );
          syncChatSummaryCaches(queryClient, next);
          return next;
        }
      );
      return stoppedAssistant;
    }

    const previousId = trackedAssistantId;
    const errorMessage: AssistantMessage = {
      ...latestAssistant,
      status: "error",
      errorText:
        error instanceof Error
          ? error.message
          : "Не удалось получить ответ от сервера",
    };
    queryClient.setQueryData<ChatThread>(chatKeys.detail(chatId), (current) => {
      if (!current) return current;
      const next = patchAssistantMessage(current, previousId, errorMessage);
      syncChatSummaryCaches(queryClient, next);
      return next;
    });
    throw error;
  }
}
