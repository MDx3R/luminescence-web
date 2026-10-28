"use client";

import { useQueryClient } from "@tanstack/react-query";

import type { ContextMenuEntry } from "@/components/ui/context-menu";
import { documentQueries } from "@/features/documents/api";
import { useRemoveEntry, useUpdateChat } from "@/features/folders/api";
import type { FolderEntry } from "@/features/folders/model";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { downloadFile } from "@/lib/download";
import { routes } from "@/lib/routes";
import { renameTarget, useRenameStore } from "@/stores/rename";

const ENTRY_TITLE: Record<FolderEntry["kind"], string> = {
  folder: "Папка",
  chat: "Чат",
  document: "Документ",
};

/** Заголовок меню: «Чат · Выбор темы». */
export function entryMenuTitle(entry: FolderEntry): string {
  return `${ENTRY_TITLE[entry.kind]} · ${entry.name}`;
}

/** Пункты меню папки, чата или документа в дереве. */
export function useEntryMenu(entry: FolderEntry): ContextMenuEntry[] {
  const queryClient = useQueryClient();
  const removeEntry = useRemoveEntry();
  const removeWithUndo = useRemoveWithUndo();
  const startRename = useRenameStore((state) => state.startRename);
  const updateChat = useUpdateChat(entry.id);

  const rename: ContextMenuEntry = {
    kind: "action",
    label: "Переименовать",
    onSelect: () => startRename(renameTarget(entry.kind, entry.id)),
  };
  const remove = (label: string, message: string, href?: string) =>
    ({
      kind: "action",
      label,
      danger: true,
      onSelect: () =>
        removeWithUndo({
          remove: () => removeEntry(entry.id),
          message,
          href,
        }),
    }) satisfies ContextMenuEntry;
  const separator = (id: string) =>
    ({ kind: "separator", id }) satisfies ContextMenuEntry;

  switch (entry.kind) {
    case "folder":
      return [
        rename,
        separator("danger"),
        remove("Удалить папку", `Папка «${entry.name}» удалена`),
      ];
    case "chat": {
      const href = routes.chat(entry.id);
      return [
        { kind: "link", label: "Открыть", href },
        rename,
        ...(entry.status === "unread"
          ? [
              {
                kind: "action",
                label: "Отметить прочитанным",
                onSelect: () =>
                  updateChat({ status: undefined, statusReason: undefined }),
              } satisfies ContextMenuEntry,
            ]
          : []),
        separator("danger"),
        remove("Удалить чат", `Чат «${entry.name}» удалён`, href),
      ];
    }
    case "document": {
      const href = routes.document(entry.id);
      return [
        { kind: "link", label: "Открыть", href },
        rename,
        {
          kind: "action",
          label: "Экспорт",
          hint: ".md",
          onSelect: async () => {
            const text = await queryClient.fetchQuery(
              documentQueries.folderDocument(entry.id)
            );
            downloadFile(`${entry.name}.md`, text.markdown, "text/markdown");
          },
        },
        separator("danger"),
        remove("Удалить документ", `Документ «${entry.name}» удалён`, href),
      ];
    }
  }
}
