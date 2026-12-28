import { queryOptions } from "@tanstack/react-query";

import { toChatSummary } from "@/entities/chat/model/cache";
import type { ChatSummary, ChatThread } from "@/entities/chat/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { hasSessionToken } from "@/shared/api/token-storage";

import {
  mapLuminaryChatSummary,
  mapLuminaryChatThread,
  type LuminaryChatDetailDto,
  type LuminaryChatSummaryDto,
  type LuminaryMessageDto,
} from "./mappers";
import { MOCK_CHATS } from "./mocks/chats";

interface LuminaryFolderChatsContainerDto {
  id: string;
  chats: LuminaryChatSummaryDto[];
}

export const chatKeys = {
  all: ["chats"] as const,
  lists: () => [...chatKeys.all, "list"] as const,
  byFolder: (folderId: string) => [...chatKeys.lists(), { folderId }] as const,
  details: () => [...chatKeys.all, "detail"] as const,
  detail: (chatId: string) => [...chatKeys.details(), chatId] as const,
};

/** Список всех чатов пользователя (`GET /api/v1/chats/`). */
export function chatsListQueryOptions() {
  return queryOptions<ChatSummary[]>({
    queryKey: chatKeys.lists(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_CHATS.map(toChatSummary));
      }
      if (!hasSessionToken()) return [];
      const list = await apiRequest<LuminaryChatSummaryDto[]>("/api/v1/chats/");
      return list.map((item) => mapLuminaryChatSummary(item, null));
    },
  });
}

/** Список чатов конкретной папки (`GET /api/v1/folders/{folder_id}` -> `chats`). */
export function folderChatsQueryOptions(folderId: string) {
  return queryOptions<ChatSummary[]>({
    queryKey: chatKeys.byFolder(folderId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(
          MOCK_CHATS.filter((chat) => chat.folderId === folderId).map(
            toChatSummary
          )
        );
      }
      if (!hasSessionToken() || !folderId) return [];
      try {
        const folder = await apiRequest<LuminaryFolderChatsContainerDto>(
          `/api/v1/folders/${encodeURIComponent(folderId)}`
        );
        return folder.chats.map((item) =>
          mapLuminaryChatSummary(item, folder.id)
        );
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return [];
        }
        throw error;
      }
    },
  });
}

/** Полные данные одного чата (`GET /api/v1/chats/{id}` + `GET /api/v1/chats/{id}/messages`). */
export function chatDetailQueryOptions(chatId: string) {
  return queryOptions<ChatThread | null>({
    queryKey: chatKeys.detail(chatId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const found = MOCK_CHATS.find((chat) => chat.id === chatId) ?? null;
        return respond(found);
      }
      if (!hasSessionToken() || !chatId) return null;
      try {
        const encodedId = encodeURIComponent(chatId);
        const [chatDto, messagesDto] = await Promise.all([
          apiRequest<LuminaryChatDetailDto>(`/api/v1/chats/${encodedId}`),
          apiRequest<LuminaryMessageDto[]>(
            `/api/v1/chats/${encodedId}/messages?limit=50`
          ),
        ]);
        return mapLuminaryChatThread(chatDto, messagesDto);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}
