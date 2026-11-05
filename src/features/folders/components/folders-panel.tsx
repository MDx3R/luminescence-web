"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronsDownUp, FolderPlus, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { NewChatIcon } from "@/components/icons";
import { SidebarEmpty, SidebarPanel } from "@/components/sidebar/sidebar-panel";
import { IconButton } from "@/components/ui/icon-button";
import { SearchField } from "@/components/ui/search-field";
import { folderQueries } from "@/features/folders/api";
import { FolderTree } from "@/features/folders/components/folder-tree";
import {
  filterFolderTree,
  folderIds,
  toggleFolderOpen,
} from "@/features/folders/search";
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

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase("ru");
  const visibleTree = normalizedQuery ? filterFolderTree(tree, query) : tree;
  const nothingFound =
    normalizedQuery !== "" &&
    visibleTree.folders.length === 0 &&
    visibleTree.looseChats.length === 0;

  // Совпадения сразу видны: папки по пути к ним раскрываются вместе с запросом.
  const [revealedQuery, setRevealedQuery] = useState("");
  if (normalizedQuery !== revealedQuery) {
    setRevealedQuery(normalizedQuery);
    if (normalizedQuery) {
      const ids = folderIds(visibleTree);
      setExpandedIds((current) => new Set([...current, ...ids]));
    }
  }

  // Папка не уводит со страницы: клик только показывает или прячет её чаты.
  const toggleFolder = (folderId: string) =>
    setExpandedIds(
      (current) => toggleFolderOpen(current, folderId, pathname).expandedIds
    );

  const closeSearch = () => {
    setQuery("");
    setSearchOpen(false);
  };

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
          <IconButton
            label="Поиск по чатам и документам"
            active={searchOpen}
            aria-pressed={searchOpen}
            onClick={() => {
              setSearchOpen((open) => !open);
              setQuery("");
            }}
          >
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
      {searchOpen && (
        <SearchField
          label="Поиск по чатам и папкам"
          placeholder="Искать во всех папках…"
          value={query}
          autoFocus
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") closeSearch();
          }}
        />
      )}
      {nothingFound ? (
        <SidebarEmpty>Ничего не нашлось</SidebarEmpty>
      ) : (
        <FolderTree
          tree={visibleTree}
          expandedIds={expandedIds}
          onToggleFolder={toggleFolder}
        />
      )}
    </SidebarPanel>
  );
}
