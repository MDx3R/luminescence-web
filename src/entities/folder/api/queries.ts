import { queryOptions } from "@tanstack/react-query";

import type { FolderSettings, FolderTree } from "@/entities/folder/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { hasSessionToken } from "@/shared/api/token-storage";

import {
  mapLuminaryFolderSettings,
  mapLuminaryFolderTree,
  type LuminaryFolderDetailDto,
  type LuminaryFolderSummaryDto,
  type LuminaryUserChatSummaryDto,
} from "./mappers";
import { MOCK_FOLDER_SETTINGS, MOCK_FOLDER_TREE } from "./mocks/folders";

/** Иерархические ключи TanStack Query для сущности папок. */
export const folderKeys = {
  all: ["folders"] as const,
  tree: () => [...folderKeys.all, "tree"] as const,
  settingsList: () => [...folderKeys.all, "settings"] as const,
  settings: (folderId: string) =>
    [...folderKeys.settingsList(), folderId] as const,
};

async function fetchAllFolderDetails(): Promise<LuminaryFolderDetailDto[]> {
  if (!hasSessionToken()) return [];
  const summaries =
    await apiRequest<LuminaryFolderSummaryDto[]>("/api/v1/folders/");
  const details = await Promise.all(
    summaries.map((summary) =>
      apiRequest<LuminaryFolderDetailDto>(
        `/api/v1/folders/${encodeURIComponent(summary.id)}`
      )
    )
  );
  return details;
}

/** Дерево папок, документов и свободных чатов (`GET /api/v1/folders/` + `/chats/`). */
export function folderTreeQueryOptions() {
  return queryOptions<FolderTree>({
    queryKey: folderKeys.tree(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_FOLDER_TREE);
      }
      if (!hasSessionToken()) {
        return { folders: [], looseChats: [] };
      }
      const [folders, chats] = await Promise.all([
        fetchAllFolderDetails(),
        apiRequest<LuminaryUserChatSummaryDto[]>("/api/v1/chats/"),
      ]);
      return mapLuminaryFolderTree(folders, chats);
    },
  });
}

/** Список настроек всех папок (`GET /api/v1/folders/` + detail). */
export function folderSettingsListQueryOptions() {
  return queryOptions<FolderSettings[]>({
    queryKey: folderKeys.settingsList(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_FOLDER_SETTINGS);
      }
      const details = await fetchAllFolderDetails();
      return details.map(mapLuminaryFolderSettings);
    },
  });
}

/** Настройки конкретной папки (`GET /api/v1/folders/{folder_id}`). */
export function folderSettingsQueryOptions(folderId: string) {
  return queryOptions<FolderSettings | null>({
    queryKey: folderKeys.settings(folderId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(
          MOCK_FOLDER_SETTINGS.find((item) => item.folderId === folderId) ??
            null
        );
      }
      if (!hasSessionToken() || !folderId) return null;
      try {
        const dto = await apiRequest<LuminaryFolderDetailDto>(
          `/api/v1/folders/${encodeURIComponent(folderId)}`
        );
        return mapLuminaryFolderSettings(dto);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}
