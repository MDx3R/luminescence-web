"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  appendAssistantMessage,
  appendUserMessage,
  cancelChatMessageRemote,
  chatKeys,
  generateMockReply,
  PERMISSION_LABELS,
  regenerateAndStreamReplyIntoCache,
  resolveAskInChat,
  resolveConfirmInChat,
  sendAndStreamReplyIntoCache,
  toChatSummary,
  upsertChatSummary,
  type AssistantMessage,
  type ChatPermissionId,
  type ChatSummary,
  type ChatThread,
  type MessageMention,
  type UserAnswerItem,
  type UserMessage,
} from "@/entities/chat";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { getNow } from "@/shared/lib/clock";
import type { TileTone } from "@/shared/ui/tile";

export interface SendMessageVariables {
  chatId: string;
  text: string;
  mentions?: readonly MessageMention[];
  modelLabel?: string;
  agentId?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  targetDocumentId?: string;
  targetDocumentTitle?: string;
  compact?: boolean;
  signal?: AbortSignal;
  onCancelableMessageId?: (messageId: string) => void;
}

export interface CancelMessageVariables {
  chatId: string;
  messageId: string;
}

export interface RegenerateMessageVariables {
  chatId: string;
  messageId: string;
  signal?: AbortSignal;
  onCancelableMessageId?: (messageId: string) => void;
}

export interface ResolveAskVariables {
  chatId: string;
  messageId: string;
  answers: UserAnswerItem[];
  skipped: boolean;
  modelLabel?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  compact?: boolean;
}

export interface ResolveConfirmVariables {
  chatId: string;
  messageId: string;
  permissionId: ChatPermissionId;
  decision: "allowed-once" | "allowed-chat" | "denied";
  note?: string;
  modelLabel?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  compact?: boolean;
}

let messageSeq = 0;

function nextMessageId(prefix: string): string {
  messageSeq += 1;
  return `${prefix}-${messageSeq}`;
}

function syncChatListsCache(
  queryClient: ReturnType<typeof useQueryClient>,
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

/**
 * Мутация отправки сообщения пользователя.
 * В режиме API (`NEXT_PUBLIC_API_URL`) выполняет 2-шаговый контракт:
 * 1) `POST /api/v1/chats/{chat_id}/messages` -> `{ user_message_id, assistant_message_id }`,
 * 2) `POST /api/v1/chats/{chat_id}/messages/{assistant_message_id}/stream` (SSE).
 */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation<AssistantMessage, Error, SendMessageVariables>({
    mutationFn: async (variables) => {
      const createdAt = getNow();
      const trimmedText = variables.text.trim();
      const userMessage: UserMessage = {
        id: nextMessageId("user"),
        role: "user",
        createdAt,
        text: trimmedText,
        segments:
          variables.mentions && variables.mentions.length > 0
            ? [
                ...variables.mentions.map((mention) => ({
                  type: "mention" as const,
                  mention,
                })),
                ...(trimmedText
                  ? [
                      {
                        type: "text" as const,
                        text: ` ${trimmedText}`,
                      },
                    ]
                  : []),
              ]
            : undefined,
      };

      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(variables.chatId),
        (current) => {
          if (!current) return current;
          const next = appendUserMessage(current, userMessage);
          syncChatListsCache(queryClient, next);
          return next;
        }
      );

      if (isApiEnabled() && isUuid(variables.chatId)) {
        return sendAndStreamReplyIntoCache({
          queryClient,
          chatId: variables.chatId,
          content: trimmedText,
          agentId: variables.agentId,
          agentName: variables.agentName,
          agentInitial: variables.agentInitial,
          agentTone: variables.agentTone,
          modelLabel: variables.modelLabel,
          compact: variables.compact,
          signal: variables.signal,
          onCancelableMessageId: variables.onCancelableMessageId,
        });
      }

      const reply = await generateMockReply({
        replyId: nextMessageId("assistant"),
        prompt: variables.text,
        mentions: variables.mentions,
        modelLabel: variables.modelLabel,
        agentName: variables.agentName,
        agentInitial: variables.agentInitial,
        agentTone: variables.agentTone,
        targetDocumentId: variables.targetDocumentId,
        targetDocumentTitle: variables.targetDocumentTitle,
        compact: variables.compact,
      });

      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(variables.chatId),
        (current) => {
          if (!current) return current;
          const next = appendAssistantMessage(current, reply);
          syncChatListsCache(queryClient, next);
          return next;
        }
      );

      return reply;
    },
  });
}

/** Мутация отмены активной генерации ответа (`POST /api/v1/chats/{id}/messages/{mid}/cancel`). */
export function useCancelMessage() {
  return useMutation<void, Error, CancelMessageVariables>({
    mutationFn: async ({ chatId, messageId }) => {
      if (!isApiEnabled() || !isUuid(chatId) || !isUuid(messageId)) return;
      await cancelChatMessageRemote(chatId, messageId);
    },
  });
}

/** Мутация перегенерации ответа ассистента (`POST /api/v1/chats/{id}/messages/{mid}/regenerate`). */
export function useRegenerateMessage() {
  const queryClient = useQueryClient();

  return useMutation<AssistantMessage, Error, RegenerateMessageVariables>({
    mutationFn: async (variables) => {
      if (
        !isApiEnabled() ||
        !isUuid(variables.chatId) ||
        !isUuid(variables.messageId)
      ) {
        throw new Error(
          "Перегенерация доступна только для сохранённых чатов API"
        );
      }
      return regenerateAndStreamReplyIntoCache({
        queryClient,
        chatId: variables.chatId,
        messageId: variables.messageId,
        signal: variables.signal,
        onCancelableMessageId: variables.onCancelableMessageId,
      });
    },
  });
}

/** Мутация ответа или пропуска карточки Ask с продолжением генерации ассистента. */
export function useResolveAsk() {
  const queryClient = useQueryClient();

  return useMutation<AssistantMessage, Error, ResolveAskVariables>({
    mutationFn: async (variables) => {
      const resolvedAt = getNow();

      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(variables.chatId),
        (current) => {
          if (!current) return current;
          let next = resolveAskInChat(
            current,
            variables.messageId,
            variables.answers,
            variables.skipped,
            resolvedAt
          );
          if (!variables.skipped && variables.answers.length > 0) {
            const answerSummary = variables.answers
              .map((item) => item.answer)
              .join("; ");
            next = appendUserMessage(next, {
              id: nextMessageId("user-ask"),
              role: "user",
              createdAt: resolvedAt,
              text: answerSummary,
              answers: variables.answers,
            });
          }
          syncChatListsCache(queryClient, next);
          return next;
        }
      );

      const reply = await generateMockReply({
        replyId: nextMessageId("assistant-ask"),
        prompt: variables.skipped
          ? "Пропустить уточнение"
          : "Ответы на вопросы",
        answers: variables.answers,
        modelLabel: variables.modelLabel,
        agentName: variables.agentName,
        agentInitial: variables.agentInitial,
        agentTone: variables.agentTone,
        compact: variables.compact,
      });

      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(variables.chatId),
        (current) => {
          if (!current) return current;
          const next = appendAssistantMessage(current, reply);
          syncChatListsCache(queryClient, next);
          return next;
        }
      );

      return reply;
    },
  });
}

/** Мутация решения по карточке Confirm (один раз / в этом чате / отклонить) с продолжением ассистента. */
export function useResolveConfirm() {
  const queryClient = useQueryClient();

  return useMutation<AssistantMessage, Error, ResolveConfirmVariables>({
    mutationFn: async (variables) => {
      const resolvedAt = getNow();
      const permLabel = PERMISSION_LABELS[variables.permissionId];
      const decisionText =
        variables.decision === "denied"
          ? `${permLabel} · отклонено`
          : variables.decision === "allowed-chat"
            ? `${permLabel} · разрешено в этом чате`
            : `${permLabel} · разрешено один раз`;

      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(variables.chatId),
        (current) => {
          if (!current) return current;
          const next = resolveConfirmInChat(
            current,
            variables.messageId,
            variables.decision,
            decisionText,
            resolvedAt,
            variables.note
          );
          syncChatListsCache(queryClient, next);
          return next;
        }
      );

      const reply = await generateMockReply({
        replyId: nextMessageId("assistant-confirm"),
        prompt: decisionText,
        permissionDecision: {
          permissionId: variables.permissionId,
          decision:
            variables.decision === "allowed-chat"
              ? "chat"
              : variables.decision === "allowed-once"
                ? "once"
                : "deny",
          note: variables.note,
        },
        modelLabel: variables.modelLabel,
        agentName: variables.agentName,
        agentInitial: variables.agentInitial,
        agentTone: variables.agentTone,
        compact: variables.compact,
      });

      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(variables.chatId),
        (current) => {
          if (!current) return current;
          const next = appendAssistantMessage(current, reply);
          syncChatListsCache(queryClient, next);
          return next;
        }
      );

      return reply;
    },
  });
}
