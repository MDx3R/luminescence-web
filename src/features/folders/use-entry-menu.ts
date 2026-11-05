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

type EntryMenuHandlers = {
  pinned?: boolean;
  onPin?: () => void;
  onMove?: () => void;
  onOpenWithChat?: () => void;
};

const separator = (id: string) =>
  ({ kind: "separator", id }) satisfies ContextMenuEntry;

/** Пункты меню чата, документа или подпапки. */
export function useEntryMenu(
  entry: FolderEntry,
  handlers: EntryMenuHandlers = {}
): ContextMenuEntry[] {
  const queryClient = useQueryClient();
  const removeEntry = useRemoveEntry();
  const removeWithUndo = useRemoveWithUndo();
  const startRename = useRenameStore((state) => state.startRename);
  const updateChat = useUpdateChat(entry.id);
  const showToast = useToastStore((state) => state.showToast);

  const rename: ContextMenuEntry = {
    kind: "action",
    label: "Переименовать",
    icon: "rename",
    shortcut: "F2",
    onSelect: () => startRename(renameTarget(entry.kind, entry.id)),
  };
  const remove = (message: string, screens: string[]): ContextMenuEntry => ({
    kind: "action",
    label: "Удалить",
    icon: "trash",
    shortcut: "Delete",
    danger: true,
    hint:
      entry.kind === "chat" && entry.status === "running"
        ? "работает"
        : undefined,
    disabled: entry.kind === "chat" && entry.status === "running",
    onSelect: () =>
      removeWithUndo({
        remove: () => removeEntry(entry.id),
        message,
        screens,
      }),
  });
  const saveSource = (message: string): ContextMenuEntry => ({
    kind: "action",
    label: "Сохранить как источник",
    icon: "source",
    onSelect: () => showToast(message),
  });
  const exportMd = (onSelect: () => void): ContextMenuEntry => ({
    kind: "action",
    label: "Экспорт .md",
    icon: "export",
    onSelect,
  });

  switch (entry.kind) {
    case "folder":
      return [
        {
          kind: "action",
          label: "Новый документ",
          icon: "plus",
          onSelect: () => showToast(`Новый документ в «${entry.name}»`),
        },
        rename,
        separator("danger"),
        remove(`Подпапка «${entry.name}» удалена`, folderScreens(entry)),
      ];
    case "chat": {
      const href = routes.chat(entry.id);
      return [
        rename,
        {
          kind: "action",
          label: handlers.pinned ? "Открепить" : "Закрепить",
          icon: "pin",
          onSelect: () => handlers.onPin?.(),
        },
        {
          kind: "action",
          label: "Переместить в папку…",
          icon: "move",
          onSelect: () => handlers.onMove?.(),
        },
        ...(entry.status === "unread"
          ? [
              {
                kind: "action",
                label: "Отметить прочитанным",
                icon: "read",
                onSelect: () =>
                  updateChat({ status: undefined, statusReason: undefined }),
              } satisfies ContextMenuEntry,
            ]
          : []),
        saveSource("Чат сохранён в источники"),
        exportMd(() => showToast(`Файл «${entry.name}.md» скачан`)),
        separator("danger"),
        remove(`Чат «${entry.name}» удалён`, [href]),
      ];
    }
    case "document": {
      const href = routes.document(entry.id);
      return [
        {
          kind: "action",
          label: "Открыть с чатом папки",
          icon: "chat",
          onSelect: () => handlers.onOpenWithChat?.(),
        },
        rename,
        {
          kind: "action",
          label: "Дублировать",
          icon: "dup",
          onSelect: () => showToast(`Создана копия «${entry.name}»`),
        },
        saveSource(`«${entry.name}» сохранён в источники`),
        exportMd(() => {
          queryClient
            .fetchQuery(documentQueries.folderDocument(entry.id))
            .then((text) =>
              downloadFile(`${entry.name}.md`, text.markdown, "text/markdown")
            )
            .catch(() => showToast("Не удалось скачать документ"));
        }),
        separator("danger"),
        remove(`Документ «${entry.name}» удалён`, [href]),
      ];
    }
  }
}

/** Экраны всего, что лежит в папке: с них уходим, если папку удалили. */
function folderScreens(folder: Folder): string[] {
  const tree = { folders: [folder], looseChats: [] };
  return [
    ...listChats(tree).map((chat) => routes.chat(chat.id)),
    ...listDocuments(tree).map((document) => routes.document(document.id)),
  ];
}
