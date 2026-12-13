import { queryOptions } from "@tanstack/react-query";

import { toChatSummary } from "@/entities/chat/model/cache";
import type { ChatSummary, ChatThread } from "@/entities/chat/model/types";
import { respond } from "@/shared/api/respond";

import { MOCK_CHATS } from "./mocks/chats";

export const chatKeys = {
  all: ["chats"] as const,
  lists: () => [...chatKeys.all, "list"] as const,
  byFolder: (folderId: string) => [...chatKeys.lists(), { folderId }] as const,
  details: () => [...chatKeys.all, "detail"] as const,
  detail: (chatId: string) => [...chatKeys.details(), chatId] as const,
};

/** Список всех чатов пользователя. */
export function chatsListQueryOptions() {
  return queryOptions<ChatSummary[]>({
    queryKey: chatKeys.lists(),
    queryFn: () => respond(MOCK_CHATS.map(toChatSummary)),
  });
}

/** Список чатов конкретной папки. */
export function folderChatsQueryOptions(folderId: string) {
  return queryOptions<ChatSummary[]>({
    queryKey: chatKeys.byFolder(folderId),
    queryFn: () =>
      respond(
        MOCK_CHATS.filter((chat) => chat.folderId === folderId).map(
          toChatSummary
        )
      ),
  });
}

/** Полные данные одного чата (сообщения, временные права, модель). */
export function chatDetailQueryOptions(chatId: string) {
  return queryOptions<ChatThread | null>({
    queryKey: chatKeys.detail(chatId),
    queryFn: () => {
      const found = MOCK_CHATS.find((chat) => chat.id === chatId) ?? null;
      return respond(found);
    },
  });
}
