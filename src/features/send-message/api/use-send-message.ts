"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  appendAssistantMessage,
  appendUserMessage,
  chatKeys,
  generateMockReply,
  PERMISSION_LABELS,
  resolveAskInChat,
  resolveConfirmInChat,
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
import { getNow } from "@/shared/lib/clock";
import type { TileTone } from "@/shared/ui/tile";

export interface SendMessageVariables {
  chatId: string;
  text: string;
  mentions?: readonly MessageMention[];
  modelLabel?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  targetDocumentId?: string;
  targetDocumentTitle?: string;
  compact?: boolean;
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

/** Мутация отправки сообщения пользователя с генерацией мок-ответа ассистента через кэш TanStack Query. */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation<AssistantMessage, Error, SendMessageVariables>({
    mutationFn: async (variables) => {
      const createdAt = getNow();
      const userMessage: UserMessage = {
        id: nextMessageId("user"),
        role: "user",
        createdAt,
        text: variables.text.trim(),
        segments:
          variables.mentions && variables.mentions.length > 0
            ? [
                ...variables.mentions.map((mention) => ({
                  type: "mention" as const,
                  mention,
                })),
                ...(variables.text.trim()
                  ? [
                      {
                        type: "text" as const,
                        text: ` ${variables.text.trim()}`,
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
