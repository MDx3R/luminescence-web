"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import { folderQueries } from "@/features/folders/api";
import { findTopFolder } from "@/features/folders/tree";
import { graphQueries } from "@/features/graphs/api";
import { parseScreen } from "@/lib/routes";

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

  const { data: graph } = useQuery({
    ...graphQueries.detail(graphId ?? ""),
    enabled: graphId !== null,
  });
  const { data: tree } = useQuery({
    ...folderQueries.tree(),
    enabled: entryId !== null,
  });

  if (graph) return graph.runFolder;
  if (entryId !== null && tree) {
    const folder = findTopFolder(tree, entryId);
    return folder ? { id: folder.id, name: folder.name } : null;
  }
  return null;
}
