import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import type {
  ChatEntry,
  FolderEntry,
  FolderSettings,
  FolderTree,
} from "@/features/folders/model";
import {
  insertEntry,
  removeEntry,
  renameEntry,
  restoreEntry,
  updateChat,
} from "@/features/folders/tree";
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

/**
 * Меняет чат в дереве папок: статус и время последней активности.
 */
export function useUpdateChat(chatId: string) {
  const queryClient = useQueryClient();
  return useCallback(
    (
      patch: Partial<
        Pick<ChatEntry, "status" | "statusReason" | "lastActivityAt">
      >
    ) =>
      queryClient.setQueryData(
        folderQueries.tree().queryKey,
        (current) => current && updateChat(current, chatId, patch)
      ),
    [queryClient, chatId]
  );
}

/** Вставляет папку, чат или документ в кэш дерева. */
export function useInsertEntry() {
  const queryClient = useQueryClient();
  return useCallback(
    (parentId: string | null, entry: FolderEntry, index = 0) =>
      queryClient.setQueryData(
        folderQueries.tree().queryKey,
        (current) => current && insertEntry(current, parentId, entry, index)
      ),
    [queryClient]
  );
}

/** Переименовывает папку, чат или документ в дереве. */
export function useRenameEntry() {
  const queryClient = useQueryClient();
  return useCallback(
    (entryId: string, name: string) =>
      queryClient.setQueryData(
        folderQueries.tree().queryKey,
        (current) => current && renameEntry(current, entryId, name)
      ),
    [queryClient]
  );
}

/**
 * Убирает запись из дерева и возвращает функцию, которая вернёт её
 * на прежнее место; null, если записи нет.
 */
export function useRemoveEntry() {
  const queryClient = useQueryClient();
  return useCallback(
    (entryId: string): (() => void) | null => {
      const { queryKey } = folderQueries.tree();
      const tree = queryClient.getQueryData(queryKey);
      const result = tree && removeEntry(tree, entryId);
      if (!result) return null;
      queryClient.setQueryData(queryKey, result.tree);
      return () =>
        queryClient.setQueryData(
          queryKey,
          (current) => current && restoreEntry(current, result.removal)
        );
    },
    [queryClient]
  );
}
