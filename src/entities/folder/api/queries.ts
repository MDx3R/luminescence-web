import { queryOptions } from "@tanstack/react-query";

import type { FolderSettings, FolderTree } from "@/entities/folder/model/types";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";

import {
  mapApiFolderSettings,
  mapApiFolderTree,
  type ApiFolderDetailDto,
  type ApiFolderTreeDto,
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

/** Дерево папок и чатов «Без папки» одним запросом (`GET /api/v1/folders/tree`). */
export function folderTreeQueryOptions() {
  return queryOptions<FolderTree>({
    queryKey: folderKeys.tree(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_FOLDER_TREE);
      }
      const treeDto = await apiRequest<ApiFolderTreeDto>(
        "/api/v1/folders/tree"
      );
      return mapApiFolderTree(treeDto);
    },
  });
}

/** Настройки всех папок (`GET /api/v1/folders`). */
export function folderSettingsListQueryOptions() {
  return queryOptions<FolderSettings[]>({
    queryKey: folderKeys.settingsList(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond([...MOCK_FOLDER_SETTINGS]);
      }
      const list = await apiRequest<ApiFolderDetailDto[]>("/api/v1/folders");
      return list.map(mapApiFolderSettings);
    },
  });
}

/** Настройки конкретной папки (`GET /api/v1/folders/{folder_id}`). */
export function folderSettingsQueryOptions(folderId: string) {
  return queryOptions<FolderSettings | null>({
    queryKey: folderKeys.settings(folderId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const found =
          MOCK_FOLDER_SETTINGS.find((item) => item.folderId === folderId) ??
          null;
        return respond(found);
      }
      if (!isUuid(folderId)) return null;
      try {
        const dto = await apiRequest<ApiFolderDetailDto>(
          `/api/v1/folders/${encodeURIComponent(folderId)}`
        );
        return mapApiFolderSettings(dto);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}
