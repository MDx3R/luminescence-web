import { queryOptions } from "@tanstack/react-query";

import type { FolderTree } from "@/features/folders/model";
import { FOLDER_TREE } from "@/mocks/folders";
import { respond } from "@/mocks/respond";

export function fetchFolderTree(): Promise<FolderTree> {
  return respond(FOLDER_TREE);
}

export const folderQueries = {
  all: () => ["folders"] as const,
  tree: () =>
    queryOptions({
      queryKey: [...folderQueries.all(), "tree"],
      queryFn: fetchFolderTree,
    }),
};
