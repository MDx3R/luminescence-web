"use client";

import { useQueryClient } from "@tanstack/react-query";

import type { ContextMenuEntry } from "@/components/ui/context-menu";
import { documentQueries } from "@/features/documents/api";
import { useRemoveEntry, useUpdateChat } from "@/features/folders/api";
import type { Folder, FolderEntry } from "@/features/folders/model";
import { listChats, listDocuments } from "@/features/folders/tree";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { downloadFile } from "@/lib/download";
import { routes } from "@/lib/routes";
import { renameTarget, useRenameStore } from "@/stores/rename";
import { useToastStore } from "@/stores/toast";

const ENTRY_TITLE: Record<FolderEntry["kind"], string> = {
  folder: "Папка",
  chat: "Чат",
  document: "Документ",
};

/** Заголовок меню: «Чат · Выбор темы». */
export function entryMenuTitle(entry: FolderEntry): string {
  return `${ENTRY_TITLE[entry.kind]} · ${entry.name}`;
}

/** Экраны всего, что лежит в папке: с них уходим, если папку удалили. */
function folderScreens(folder: Folder): string[] {
  const tree = { folders: [folder], looseChats: [] };
  return [
    ...listChats(tree).map((chat) => routes.chat(chat.id)),
    ...listDocuments(tree).map((document) => routes.document(document.id)),
  ];
}

const separator = (id: string) =>
  ({ kind: "separator", id }) satisfies ContextMenuEntry;

/** Пункты меню папки, чата или документа в дереве. */
export function useEntryMenu(entry: FolderEntry): ContextMenuEntry[] {
  const queryClient = useQueryClient();
  const removeEntry = useRemoveEntry();
  const removeWithUndo = useRemoveWithUndo();
  const startRename = useRenameStore((state) => state.startRename);
  const updateChat = useUpdateChat(entry.id);
  const showToast = useToastStore((state) => state.showToast);

  const rename: ContextMenuEntry = {
    kind: "action",
    label: "Переименовать",
    onSelect: () => startRename(renameTarget(entry.kind, entry.id)),
  };
  const remove = (
    label: string,
    message: string,
    screens: string[],
    blocked?: string
  ): ContextMenuEntry => ({
    kind: "action",
    label,
    danger: true,
    hint: blocked,
    disabled: blocked !== undefined,
    onSelect: () =>
      removeWithUndo({
        remove: () => removeEntry(entry.id),
        message,
        screens,
      }),
  });

  switch (entry.kind) {
    case "folder":
      return [
        rename,
        separator("danger"),
        remove(
          "Удалить папку",
          `Папка «${entry.name}» удалена`,
          folderScreens(entry)
        ),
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
        // Идущий запуск сначала останавливают в самом чате.
        remove(
          "Удалить чат",
          `Чат «${entry.name}» удалён`,
          [href],
          entry.status === "running" ? "идёт запуск" : undefined
        ),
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
          onSelect: () => {
            queryClient
              .fetchQuery(documentQueries.folderDocument(entry.id))
              .then((text) =>
                downloadFile(`${entry.name}.md`, text.markdown, "text/markdown")
              )
              .catch(() => showToast("Не удалось скачать документ"));
          },
        },
        separator("danger"),
        remove("Удалить документ", `Документ «${entry.name}» удалён`, [href]),
      ];
    }
  }
}
