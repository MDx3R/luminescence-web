"use client";

import { useQueryClient } from "@tanstack/react-query";

import type { ContextMenuEntry } from "@/components/ui/context-menu";
import { chatQueries } from "@/features/chats/api";
import { documentQueries } from "@/features/documents/api";
import {
  useRemoveEntry,
  useUpdateChat,
  folderQueries,
} from "@/features/folders/api";
import {
  chatMarkdown,
  localMarkdownOf,
} from "@/features/folders/local-entries";
import type { Folder, FolderEntry } from "@/features/folders/model";
import { LOOSE_FOLDER_ID } from "@/features/folders/sidebar-model";
import {
  findTopFolder,
  listChats,
  listDocuments,
} from "@/features/folders/tree";
import { useAddSource } from "@/features/sources/api";
import type { Source } from "@/features/sources/model";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { downloadFile } from "@/lib/download";
import { routes } from "@/lib/routes";
import { FOLDER_SETTINGS } from "@/mocks/folders";
import { renameTarget, useRenameStore } from "@/stores/rename";
import { useToastStore } from "@/stores/toast";

type EntryMenuHandlers = {
  pinned?: boolean;
  onPin?: () => void;
  onMove?: () => void;
  onOpenWithChat?: () => void;
  /** Свой путь удаления: чат, которого ещё нет в дереве. Возвращает восстановление. */
  onRemove?: () => (() => void) | null;
  /** Новый документ внутри подпапки: строка, выбор и раскрытие живут в панели. */
  onNewDocument?: () => void;
  /** Копия документа: строка вставляется в панели, меню только открывает действие. */
  onDuplicate?: () => void;
  /** Папка строки, если её нет в дереве: чат, вставленный «+». */
  folderId?: string;
  folderName?: string;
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
  const addSource = useAddSource();

  const saveEntryAsSource = (
    saved: Extract<FolderEntry, { kind: "chat" | "document" }>,
    message: string
  ) => {
    const tree = queryClient.getQueryData(folderQueries.tree().queryKey);
    const owner = tree && findTopFolder(tree, saved.id);
    const folderId = owner?.id ?? handlers.folderId;
    const folderName = owner?.name ?? handlers.folderName;
    const linked =
      folderId !== undefined && folderId !== LOOSE_FOLDER_ID ? folderId : null;
    const source: Source = {
      id: `saved:${saved.kind}:${saved.id}`,
      name: `${saved.name}.md`,
      kind: saved.kind === "chat" ? "chat" : "folder-document",
      origin: folderName,
      version: 1,
      tags: [],
      folderIds: linked ? [linked] : [],
    };
    addSource(source);
    if (linked) {
      queryClient.setQueryData(
        folderQueries.settings(linked).queryKey,
        (current) => {
          const base =
            current ?? FOLDER_SETTINGS.find((item) => item.folderId === linked);
          if (!base || base.sources.sourceIds.includes(source.id)) return base;
          return {
            ...base,
            sources: {
              ...base.sources,
              sourceIds: [...base.sources.sourceIds, source.id],
            },
          };
        }
      );
    }
    showToast(message);
  };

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
    onSelect: () =>
      removeWithUndo({
        remove: () => handlers.onRemove?.() ?? removeEntry(entry.id),
        message,
        screens,
      }),
  });
  const saveSource = (message: string): ContextMenuEntry => ({
    kind: "action",
    label: "Сохранить как источник",
    icon: "source",
    onSelect: () => {
      if (entry.kind === "folder") return;
      saveEntryAsSource(entry, message);
    },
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
          onSelect: () => handlers.onNewDocument?.(),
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
        exportMd(() => {
          queryClient
            .fetchQuery(chatQueries.transcript(entry.id))
            .then((transcript) => {
              downloadFile(
                `${entry.name}.md`,
                chatMarkdown(entry.name, transcript),
                "text/markdown"
              );
              showToast(`Файл «${entry.name}.md» скачан`);
            })
            .catch(() => showToast("Не удалось скачать документ"));
        }),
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
          onSelect: () => handlers.onDuplicate?.(),
        },
        saveSource(`«${entry.name}» сохранён в источники`),
        exportMd(() => {
          const stored = localMarkdownOf(entry.id);
          if (stored !== undefined) {
            downloadFile(`${entry.name}.md`, stored, "text/markdown");
            showToast(`Файл «${entry.name}.md» скачан`);
            return;
          }
          queryClient
            .fetchQuery(documentQueries.folderDocument(entry.id))
            .then((text) => {
              downloadFile(`${entry.name}.md`, text.markdown, "text/markdown");
              showToast(`Файл «${entry.name}.md» скачан`);
            })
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
