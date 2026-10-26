import { queryOptions, useQueryClient } from "@tanstack/react-query";

import type { FolderSettings, FolderTree } from "@/features/folders/model";
import { FOLDER_SETTINGS, FOLDER_TREE } from "@/mocks/folders";
import { respond } from "@/mocks/respond";

export function fetchFolderTree(): Promise<FolderTree> {
  return respond(FOLDER_TREE);
}

function fetchFolderSettings(folderId: string): Promise<FolderSettings> {
  const settings = FOLDER_SETTINGS.find(
    (candidate) => candidate.folderId === folderId
  );
  if (!settings) throw new Error(`Нет настроек папки ${folderId}`);
  return respond(settings);
}

export const folderQueries = {
  all: () => ["folders"] as const,
  tree: () =>
    queryOptions({
      queryKey: [...folderQueries.all(), "tree"],
      queryFn: fetchFolderTree,
    }),
  settings: (folderId: string) =>
    queryOptions({
      queryKey: [...folderQueries.all(), "settings", folderId],
      queryFn: () => fetchFolderSettings(folderId),
    }),
};

/**
 * Меняет настройки папки. В демо они живут в кэше запросов: все экраны
 * и чаты папки видят изменение сразу.
 */
export function useUpdateFolderSettings(folderId: string) {
  const queryClient = useQueryClient();
  return (update: (settings: FolderSettings) => FolderSettings) =>
    queryClient.setQueryData(
      folderQueries.settings(folderId).queryKey,
      (current) => current && update(current)
    );
}
