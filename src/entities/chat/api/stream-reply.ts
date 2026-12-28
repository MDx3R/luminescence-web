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
import type { ApiSseEvent, ApiSseStepDto } from "@/shared/api/sse";
import { getNow } from "@/shared/lib/clock";
import type { TileTone } from "@/shared/ui/tile";

import {
  regenerateChatMessageRemote,
  sendChatMessageRemote,
  streamChatMessageRemote,
} from "./commands";
import {
  mapApiCitations,
  mapApiGenerationInfo,
  mapApiTrace,
  parseAssistantMarkdownBlocks,
} from "./mappers";
import { chatKeys } from "./queries";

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
  targetId: string,
  nextMessage: AssistantMessage
): ChatThread {
  const replaced = replaceMessageInChat(current, targetId, () => nextMessage);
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

function upsertStep(
  steps: readonly ApiSseStepDto[],
  incoming: ApiSseStepDto
): ApiSseStepDto[] {
  const incomingKind = incoming.kind ?? incoming.step_type ?? "";
  const idx = steps.findIndex((s) => {
    if (s.id && incoming.id) return s.id === incoming.id;
    return (
      (s.kind ?? s.step_type ?? "") === incomingKind &&
      s.label === incoming.label
    );
  });
  if (idx >= 0) {
    return steps.map((s, i) => (i === idx ? incoming : s));
  }
  return [...steps, incoming];
}

async function consumeChatSseIntoCache(params: {
  queryClient: QueryClient;
  chatId: string;
  assistantMessageId: string;
  initialAssistant: AssistantMessage;
  streamFn: (
    onEvent: (event: ApiSseEvent, accumulated: string) => void
  ) => Promise<string>;
}): Promise<AssistantMessage> {
  const { queryClient, chatId, initialAssistant, streamFn } = params;
  let trackedId = params.assistantMessageId;
  let latestAssistant: AssistantMessage = initialAssistant;
  let collectedSteps: ApiSseStepDto[] = [];

  const commit = (previousId: string, next: AssistantMessage) => {
    queryClient.setQueryData<ChatThread>(chatKeys.detail(chatId), (current) => {
      if (!current) return current;
      const updated = patchAssistantMessage(current, previousId, next);
      syncChatSummaryCaches(queryClient, updated);
      return updated;
    });
  };

  try {
    const fullText = await streamFn((event, accumulated) => {
      const previousId = trackedId;
      const nextId = event.message_id || trackedId;

      if (event.type === "start") {
        latestAssistant = {
          ...latestAssistant,
          id: nextId,
          status: "writing",
        };
      } else if (event.type === "step") {
        collectedSteps = upsertStep(collectedSteps, event.step);
        latestAssistant = {
          ...latestAssistant,
          id: nextId,
          status: "writing",
          trace: mapApiTrace(collectedSteps, true),
        };
      } else if (event.type === "citations") {
        const citations = mapApiCitations(event.citations);
        const indexSet = citations
          ? new Set(citations.map((c) => c.index))
          : undefined;
        latestAssistant = {
          ...latestAssistant,
          id: nextId,
          citations,
          blocks: parseAssistantMarkdownBlocks(accumulated, indexSet),
        };
      } else if (event.type === "delta") {
        const indexSet = latestAssistant.citations
          ? new Set(latestAssistant.citations.map((c) => c.index))
          : undefined;
        latestAssistant = {
          ...latestAssistant,
          id: nextId,
          status: "writing",
          blocks: parseAssistantMarkdownBlocks(accumulated, indexSet),
        };
      } else if (event.type === "done") {
        const citations =
          mapApiCitations(event.citations) ?? latestAssistant.citations;
        const indexSet = citations
          ? new Set(citations.map((c) => c.index))
          : undefined;
        const finalSteps = event.trace?.steps ?? collectedSteps;
        const generationInfo =
          mapApiGenerationInfo(event.generation_info) ??
          latestAssistant.generationInfo;

        latestAssistant = {
          ...latestAssistant,
          id: nextId,
          status: "ready",
          citations,
          trace: mapApiTrace(finalSteps, false),
          generationInfo,
          head: latestAssistant.head
            ? {
                ...latestAssistant.head,
                meta:
                  event.generation_info?.model ??
                  event.generation_info?.model_id ??
                  latestAssistant.head.meta,
              }
            : undefined,
          blocks: parseAssistantMarkdownBlocks(accumulated, indexSet),
        };
      } else if (event.type === "error") {
        latestAssistant = {
          ...latestAssistant,
          id: nextId,
          status: "error",
          trace: mapApiTrace(collectedSteps, false),
          errorText: event.error || "Ошибка генерации ответа",
        };
      }

      trackedId = latestAssistant.id;
      commit(previousId, latestAssistant);
    });

    if (latestAssistant.status === "writing") {
      const previousId = trackedId;
      const indexSet = latestAssistant.citations
        ? new Set(latestAssistant.citations.map((c) => c.index))
        : undefined;
      latestAssistant = {
        ...latestAssistant,
        status: "ready",
        trace: mapApiTrace(collectedSteps, false),
        blocks: parseAssistantMarkdownBlocks(fullText, indexSet),
      };
      commit(previousId, latestAssistant);
    }

    return latestAssistant;
  } catch (error) {
    // Прерывание пользователем (кнопка «Остановить») завершает текущий текст без баннера ошибки.
    if (
      (error instanceof DOMException || error instanceof Error) &&
      error.name === "AbortError"
    ) {
      const previousId = trackedId;
      const stopped: AssistantMessage = {
        ...latestAssistant,
        status: "ready",
        trace: mapApiTrace(collectedSteps, false),
      };
      commit(previousId, stopped);
      return stopped;
    }

    const previousId = trackedId;
    const failed: AssistantMessage = {
      ...latestAssistant,
      status: "error",
      trace: mapApiTrace(collectedSteps, false),
      errorText:
        error instanceof Error
          ? error.message
          : "Не удалось получить ответ от сервера",
    };
    commit(previousId, failed);
    throw error;
  }
}

export interface SendAndStreamReplyOptions {
  queryClient: QueryClient;
  chatId: string;
  content: string;
  attachmentIds?: readonly string[];
  agentId?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  modelLabel?: string;
  compact?: boolean;
  signal?: AbortSignal;
  /** Вызывается сразу после шага 1 с `assistant_message_id` для отмены через `/cancel`. */
  onCancelableMessageId?: (messageId: string) => void;
}

/**
 * Выполняет 2-шаговый контракт отправки сообщения в luminescence API:
 * 1) `POST /api/v1/chats/{chat_id}/messages` -> `{ user_message_id, assistant_message_id }`;
 * 2) `POST /api/v1/chats/{chat_id}/messages/{assistant_message_id}/stream` (SSE: start/step/citations/delta/done/error).
 */
export async function sendAndStreamReplyIntoCache(
  options: SendAndStreamReplyOptions
): Promise<AssistantMessage> {
  const {
    queryClient,
    chatId,
    content,
    attachmentIds,
    agentId = "assistant",
    agentName = "Ассистент",
    agentInitial,
    agentTone = "accent",
    modelLabel,
    compact,
    signal,
    onCancelableMessageId,
  } = options;

  const { assistant_message_id } = await sendChatMessageRemote(
    chatId,
    content,
    attachmentIds
  );
  onCancelableMessageId?.(assistant_message_id);

  const initialAssistant: AssistantMessage = {
    id: assistant_message_id,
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
    const next = appendAssistantMessage(current, initialAssistant);
    syncChatSummaryCaches(queryClient, next);
    return next;
  });

  return consumeChatSseIntoCache({
    queryClient,
    chatId,
    assistantMessageId: assistant_message_id,
    initialAssistant,
    streamFn: (onEvent) =>
      streamChatMessageRemote(chatId, assistant_message_id, onEvent, signal),
  });
}

export interface RegenerateAndStreamReplyOptions {
  queryClient: QueryClient;
  chatId: string;
  messageId: string;
  signal?: AbortSignal;
  onCancelableMessageId?: (messageId: string) => void;
}

/**
 * Перегенерирует существующий ответ ассистента через
 * `POST /api/v1/chats/{chat_id}/messages/{message_id}/regenerate` (SSE).
 */
export async function regenerateAndStreamReplyIntoCache(
  options: RegenerateAndStreamReplyOptions
): Promise<AssistantMessage> {
  const { queryClient, chatId, messageId, signal, onCancelableMessageId } =
    options;
  onCancelableMessageId?.(messageId);

  const existingChat = queryClient.getQueryData<ChatThread>(
    chatKeys.detail(chatId)
  );
  const existingMsg = existingChat?.messages.find(
    (item): item is AssistantMessage =>
      item.role === "assistant" && item.id === messageId
  );

  const initialAssistant: AssistantMessage = existingMsg
    ? {
        ...existingMsg,
        status: "writing",
        blocks: [],
        errorText: undefined,
      }
    : {
        id: messageId,
        role: "assistant",
        createdAt: getNow(),
        status: "writing",
        head: {
          agentId: "assistant",
          name: "Ассистент",
          initial: "А",
          tone: "accent",
        },
        blocks: [],
      };

  queryClient.setQueryData<ChatThread>(chatKeys.detail(chatId), (current) => {
    if (!current) return current;
    const next = patchAssistantMessage(current, messageId, initialAssistant);
    syncChatSummaryCaches(queryClient, next);
    return next;
  });

  return consumeChatSseIntoCache({
    queryClient,
    chatId,
    assistantMessageId: messageId,
    initialAssistant,
    streamFn: (onEvent) =>
      regenerateChatMessageRemote(chatId, messageId, onEvent, signal),
  });
}
