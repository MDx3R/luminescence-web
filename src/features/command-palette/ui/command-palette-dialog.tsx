"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";

import { myAgentsQueryOptions } from "@/entities/agent";
import { chatsListQueryOptions } from "@/entities/chat";
import { documentsListQueryOptions } from "@/entities/document";
import { folderTreeQueryOptions } from "@/entities/folder";
import {
  knowledgeBasesQueryOptions,
  sourcesQueryOptions,
} from "@/entities/source";
import { commandPaletteSearchQueryOptions } from "@/features/command-palette/api/queries";
import {
  buildCommandPaletteSections,
  flattenPaletteEntries,
  type PaletteEntry,
} from "@/features/command-palette/model/search";
import { useCommandPaletteStore } from "@/features/command-palette/model/store";
import { isApiEnabled } from "@/shared/api/config";
import {
  CommandPalette,
  type CommandPaletteGroup,
} from "@/shared/ui/command-palette";
import { Dialog, DialogContent } from "@/shared/ui/dialog";

export interface CommandPaletteDialogProps {
  /** Вызывается при выборе папки из палитры. */
  onSelectFolder?: (folderId: string) => void;
}

/** Глобальная командная палитра поиска (Ctrl + K) поверх рабочего пространства. */
export function CommandPaletteDialog({
  onSelectFolder,
}: CommandPaletteDialogProps) {
  const router = useRouter();
  const open = useCommandPaletteStore((state) => state.open);
  const query = useCommandPaletteStore((state) => state.query);
  const scope = useCommandPaletteStore((state) => state.scope);
  const activeIndex = useCommandPaletteStore((state) => state.activeIndex);
  const togglePalette = useCommandPaletteStore((state) => state.togglePalette);
  const closePalette = useCommandPaletteStore((state) => state.closePalette);
  const setQuery = useCommandPaletteStore((state) => state.setQuery);
  const clearScope = useCommandPaletteStore((state) => state.clearScope);
  const setActiveIndex = useCommandPaletteStore(
    (state) => state.setActiveIndex
  );

  const { data: tree } = useQuery({
    ...folderTreeQueryOptions(),
    enabled: open,
  });
  const { data: chats = [] } = useQuery({
    ...chatsListQueryOptions(),
    enabled: open,
  });
  const { data: documents = [] } = useQuery({
    ...documentsListQueryOptions(),
    enabled: open,
  });
  const { data: sources = [] } = useQuery({
    ...sourcesQueryOptions(),
    enabled: open,
  });
  const { data: knowledgeBases = [] } = useQuery({
    ...knowledgeBasesQueryOptions(),
    enabled: open,
  });
  const { data: agents = [] } = useQuery({
    ...myAgentsQueryOptions(),
    enabled: open,
  });

  const trimmedQuery = query.trim();
  const { data: remoteSections } = useQuery({
    ...commandPaletteSearchQueryOptions(trimmedQuery),
    enabled: isApiEnabled() && open && trimmedQuery.length > 0,
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        togglePalette();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePalette]);

  const sections =
    isApiEnabled() && trimmedQuery.length > 0 && remoteSections
      ? remoteSections
      : buildCommandPaletteSections({
          query,
          scopeFolderId: scope?.folderId ?? null,
          folders: tree?.folders ?? [],
          chats,
          documents,
          sources,
          knowledgeBases,
          agents,
        });

  const flatItems = flattenPaletteEntries(sections);
  const clampedIndex =
    flatItems.length > 0
      ? Math.min(Math.max(activeIndex, 0), flatItems.length - 1)
      : 0;

  const handleSelect = useCallback(
    (entry: PaletteEntry) => {
      closePalette();
      if (entry.action.kind === "navigate") {
        router.push(entry.action.href);
        return;
      }
      onSelectFolder?.(entry.action.folderId);
    },
    [closePalette, onSelectFolder, router]
  );

  let runningIndex = 0;
  const groups: CommandPaletteGroup[] = sections.map((section) => ({
    title: section.title,
    items: section.items.map((entry) => {
      const idx = runningIndex++;
      return {
        id: entry.id,
        icon: entry.icon,
        title: entry.title,
        meta: entry.meta,
        kbd: entry.kbd,
        active: idx === clampedIndex,
        onHover: () => setActiveIndex(idx),
        onSelect: () => handleSelect(entry),
      };
    }),
  }));

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closePalette();
      }}
    >
      <DialogContent
        aria-label="Поиск и команды"
        className="border-0 bg-transparent p-0 shadow-none"
      >
        <CommandPalette
          role="presentation"
          open={open}
          query={query}
          scope={
            scope
              ? {
                  badge: scope.badge,
                  label: scope.label,
                  onRemove: clearScope,
                }
              : undefined
          }
          groups={groups}
          onQueryChange={setQuery}
          onClear={() => setQuery("")}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              if (flatItems.length > 0) {
                setActiveIndex((clampedIndex + 1) % flatItems.length);
              }
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              if (flatItems.length > 0) {
                setActiveIndex(
                  (clampedIndex - 1 + flatItems.length) % flatItems.length
                );
              }
            } else if (event.key === "Enter") {
              event.preventDefault();
              const selected = flatItems[clampedIndex];
              if (selected) handleSelect(selected);
            } else if (event.key === "Escape") {
              event.preventDefault();
              closePalette();
            } else if (event.key === "Backspace" && !query && scope) {
              event.preventDefault();
              clearScope();
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
