"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronsDownUp, FolderPlus, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { NewChatIcon } from "@/components/icons";
import { SidebarPanel } from "@/components/sidebar/sidebar-panel";
import { IconButton } from "@/components/ui/icon-button";
import { folderQueries } from "@/features/folders/api";
import { FolderTree } from "@/features/folders/components/folder-tree";
import { listAncestors } from "@/features/folders/tree";
import { parseScreen } from "@/lib/routes";

const INITIALLY_EXPANDED = ["ml-coursework"];

export function FoldersPanel() {
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set(INITIALLY_EXPANDED)
  );

  // Открытый чат или документ виден в дереве: его папки раскрываются
  // при переходе, дальше их можно свернуть.
  const pathname = usePathname();
  const [revealedPath, setRevealedPath] = useState<string | null>(null);
  if (pathname !== revealedPath) {
    setRevealedPath(pathname);
    const screen = parseScreen(pathname);
    const ancestors = screen ? listAncestors(tree, screen.id) : [];
    if (ancestors.some((folder) => !expandedIds.has(folder.id))) {
      setExpandedIds(
        new Set([...expandedIds, ...ancestors.map((folder) => folder.id)])
      );
    }
  }

  const toggleFolder = (folderId: string) =>
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });

  return (
    <SidebarPanel
      actions={
        <>
          <IconButton label="Новый чат">
            <NewChatIcon />
          </IconButton>
          <IconButton label="Новая папка">
            <FolderPlus />
          </IconButton>
          <IconButton label="Поиск по чатам и документам">
            <Search />
          </IconButton>
          <IconButton
            label="Свернуть все папки"
            onClick={() => setExpandedIds(new Set())}
          >
            <ChevronsDownUp />
          </IconButton>
        </>
      }
    >
      <FolderTree
        tree={tree}
        expandedIds={expandedIds}
        onToggleFolder={toggleFolder}
      />
    </SidebarPanel>
  );
}
