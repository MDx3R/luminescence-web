import { queryOptions } from "@tanstack/react-query";

import type { FolderSettings, FolderTree } from "@/entities/folder/model/types";
import { respond } from "@/shared/api/respond";

import { MOCK_FOLDER_SETTINGS, MOCK_FOLDER_TREE } from "./mocks/folders";

/** Иерархические ключи TanStack Query для сущности папок. */
export const folderKeys = {
  all: ["folders"] as const,
  tree: () => [...folderKeys.all, "tree"] as const,
  settingsList: () => [...folderKeys.all, "settings"] as const,
  settings: (folderId: string) =>
    [...folderKeys.settingsList(), folderId] as const,
};

/** Дерево папок, документов и свободных чатов. */
export function folderTreeQueryOptions() {
  return queryOptions<FolderTree>({
    queryKey: folderKeys.tree(),
    queryFn: () => respond(MOCK_FOLDER_TREE),
  });
}

/** Список настроек всех папок. */
export function folderSettingsListQueryOptions() {
  return queryOptions<FolderSettings[]>({
    queryKey: folderKeys.settingsList(),
    queryFn: () => respond(MOCK_FOLDER_SETTINGS),
  });
}

/** Настройки конкретной папки (или `null`, если папка не найдена). */
export function folderSettingsQueryOptions(folderId: string) {
  return queryOptions<FolderSettings | null>({
    queryKey: folderKeys.settings(folderId),
    queryFn: () =>
      respond(
        MOCK_FOLDER_SETTINGS.find((item) => item.folderId === folderId) ?? null
      ),
  });
}
