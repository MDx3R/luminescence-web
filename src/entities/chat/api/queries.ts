import { queryOptions } from "@tanstack/react-query";

import { toChatSummary } from "@/entities/chat/model/cache";
import { isPendingChatId } from "@/entities/chat/model/pending-chat-store";
import type {
  ChatStatus,
  ChatSummary,
  ChatThread,
} from "@/entities/chat/model/types";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";

import {
  mapApiChatSummary,
  mapApiChatThread,
  type ApiChatDetailDto,
  type ApiChatMessageDto,
  type ApiChatSummaryDto,
} from "./mappers";
import { MOCK_CHATS } from "./mocks/chats";

interface TreeChatNodeRef {
  chat_id: string;
  name: string;
  status?: string | null;
  updated_at: string;
}

interface TreeFolderNodeRef {
  folder_id: string;
  subfolders?: TreeFolderNodeRef[];
  chats?: TreeChatNodeRef[];
}

interface TreeChatsResponseRef {
  folders: TreeFolderNodeRef[];
  loose_chats?: TreeChatNodeRef[];
}

function mapTreeChatStatus(raw: string | null | undefined): ChatStatus {
  if (raw === "working" || raw === "running" || raw === "streaming") {
    return "working";
  }
  if (raw === "waiting") return "waiting";
  if (raw === "unread" || raw === "new") return "unread";
  if (raw === "error" || raw === "failed") return "error";
  return "idle";
}

function collectTreeFolderChats(
  nodes: readonly TreeFolderNodeRef[]
): ChatSummary[] {
  const result: ChatSummary[] = [];
  for (const node of nodes) {
    for (const chat of node.chats ?? []) {
      result.push({
        id: chat.chat_id,
        title: chat.name,
        folderId: node.folder_id,
        agentId: "universal",
        status: mapTreeChatStatus(chat.status),
        updatedAt: chat.updated_at,
        messageCount: 0,
      });
    }
    if (node.subfolders && node.subfolders.length > 0) {
      result.push(...collectTreeFolderChats(node.subfolders));
    }
  }
  return result;
}

export const chatKeys = {
  all: ["chats"] as const,
  lists: () => [...chatKeys.all, "list"] as const,
  byFolder: (folderId: string) => [...chatKeys.lists(), { folderId }] as const,
  details: () => [...chatKeys.all, "detail"] as const,
  detail: (chatId: string) => [...chatKeys.details(), chatId] as const,
};

/**
 * Список всех чатов пользователя: объединяет loose-чаты (`GET /api/v1/chats`)
 * и чаты папок (`GET /api/v1/folders/tree`) без дубликатов.
 */
export function chatsListQueryOptions() {
  return queryOptions<ChatSummary[]>({
    queryKey: chatKeys.lists(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_CHATS.map(toChatSummary));
      }
      const [looseList, tree] = await Promise.all([
        apiRequest<ApiChatSummaryDto[]>("/api/v1/chats"),
        apiRequest<TreeChatsResponseRef>("/api/v1/folders/tree").catch(
          (): TreeChatsResponseRef => ({ folders: [], loose_chats: [] })
        ),
      ]);

      const merged = new Map<string, ChatSummary>();
      for (const folderChat of collectTreeFolderChats(tree.folders ?? [])) {
        merged.set(folderChat.id, folderChat);
      }
      for (const looseDto of looseList) {
        const mapped = mapApiChatSummary(looseDto);
        const existing = merged.get(mapped.id);
        merged.set(mapped.id, {
          ...mapped,
          folderId: mapped.folderId ?? existing?.folderId ?? null,
        });
      }
      return Array.from(merged.values());
    },
  });
}

/** Список чатов конкретной папки (из `GET /api/v1/folders/tree`). */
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
      if (!isUuid(folderId)) return [];
      const tree = await apiRequest<TreeChatsResponseRef>(
        "/api/v1/folders/tree"
      );
      return collectTreeFolderChats(tree.folders ?? []).filter(
        (chat) => chat.folderId === folderId
      );
    },
  });
}

/** Полные данные одного чата (`GET /api/v1/chats/{id}` + `GET /api/v1/chats/{id}/messages?limit=100`). */
export function chatDetailQueryOptions(chatId: string) {
  const isPending = isPendingChatId(chatId);
  return queryOptions<ChatThread | null>({
    queryKey: chatKeys.detail(chatId),
    ...(isPending
      ? {
          staleTime: Number.POSITIVE_INFINITY,
          refetchOnWindowFocus: false,
        }
      : {}),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const found = MOCK_CHATS.find((chat) => chat.id === chatId) ?? null;
        return respond(found);
      }
      if (!isUuid(chatId)) return null;
      try {
        const encodedId = encodeURIComponent(chatId);
        const [chatDto, messagesDto] = await Promise.all([
          apiRequest<ApiChatDetailDto>(`/api/v1/chats/${encodedId}`),
          apiRequest<ApiChatMessageDto[]>(
            `/api/v1/chats/${encodedId}/messages?limit=100`
          ).catch(() => null),
        ]);
        return mapApiChatThread(chatDto, messagesDto ?? undefined);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}
