"use client";

import { skipToken, useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import { folderQueries } from "@/features/folders/api";
import { findTopFolder } from "@/features/folders/tree";
import { graphQueries } from "@/features/graphs/api";
import { isGraphEditorPath, isLibraryPath, parseScreen } from "@/lib/routes";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

/**
 * Раздел, который сейчас показывает сайдбар, или null, если сайдбар скрыт.
 * В библиотеке сайдбара нет; «Компоненты графа» есть только в редакторе,
 * вне его вместо них открываются папки.
 */
export function useActiveSidebarSection(): SidebarSection | null {
  const pathname = usePathname();
  const section = useWorkspaceStore((state) => state.sidebarSection);
  const open = useWorkspaceStore((state) => state.sidebarOpen);

  if (!open || isLibraryPath(pathname)) return null;
  if (section === "palette" && !isGraphEditorPath(pathname)) return "folders";
  return section;
}

export type FolderRef = { id: string; name: string };

/**
 * Папка, в которой сейчас идёт работа: папка запуска открытого графа или
 * папка открытого чата и документа. Вне папки — null.
 */
export function useCurrentFolder(): FolderRef | null {
  const screen = parseScreen(usePathname());
  const graphId = screen?.screen === "graph" ? screen.id : null;
  const entryId =
    screen?.screen === "chat" || screen?.screen === "document"
      ? screen.id
      : null;

  const graphQuery = graphQueries.detail(graphId ?? "");
  const { data: graph } = useQuery({
    ...graphQuery,
    queryFn: graphId === null ? skipToken : graphQuery.queryFn,
  });
  const treeQuery = folderQueries.tree();
  const { data: tree } = useQuery({
    ...treeQuery,
    queryFn: entryId === null ? skipToken : treeQuery.queryFn,
  });

  if (graph) return graph.runFolder;
  if (entryId !== null && tree) {
    const folder = findTopFolder(tree, entryId);
    return folder ? { id: folder.id, name: folder.name } : null;
  }
  return null;
}
