"use client";

import { skipToken, useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import { folderQueries } from "@/features/folders/api";
import { findTopFolder } from "@/features/folders/tree";
import { isLibraryPath, parseScreen } from "@/lib/routes";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

/**
 * Раздел, который сейчас показывает сайдбар, или null, если сайдбар скрыт.
 * В библиотеке сайдбара нет.
 */
export function useActiveSidebarSection(): SidebarSection | null {
  const pathname = usePathname();
  const section = useWorkspaceStore((state) => state.sidebarSection);
  const open = useWorkspaceStore((state) => state.sidebarOpen);

  if (!open || isLibraryPath(pathname)) return null;
  return section;
}

export type FolderRef = { id: string; name: string };

/**
 * Папка, в которой сейчас идёт работа: папка открытого чата или документа.
 * Вне папки — null.
 */
export function useCurrentFolder(): FolderRef | null {
  const screen = parseScreen(usePathname());
  const entryId =
    screen?.screen === "chat" || screen?.screen === "document"
      ? screen.id
      : null;

  const treeQuery = folderQueries.tree();
  const { data: tree } = useQuery({
    ...treeQuery,
    queryFn: entryId === null ? skipToken : treeQuery.queryFn,
  });

  if (entryId === null || !tree) return null;
  const folder = findTopFolder(tree, entryId);
  return folder ? { id: folder.id, name: folder.name } : null;
}
