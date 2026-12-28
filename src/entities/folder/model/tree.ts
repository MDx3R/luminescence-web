import { getNow } from "@/shared/lib/clock";

import type {
  ChatEntry,
  FolderEntry,
  FolderMutationUndoResult,
  FolderNode,
  FolderSettings,
  FolderTone,
  FolderTree,
} from "./types";

export interface CreateFolderInput {
  id?: string;
  name: string;
  initials?: string;
  tone?: FolderTone;
  pinned?: boolean;
  now?: string;
}

function makeFolderId(existingIds: readonly string[]): string {
  const used = new Set(existingIds);
  let index = used.size + 1;
  let candidate = `folder-${index}`;
  while (used.has(candidate)) {
    index += 1;
    candidate = `folder-${index}`;
  }
  return candidate;
}

function findFolderInEntries(
  entries: readonly FolderEntry[],
  folderId: string
): FolderNode | null {
  for (const entry of entries) {
    if (entry.kind !== "folder") continue;
    if (entry.id === folderId) return entry;
    const nested = findFolderInEntries(entry.entries, folderId);
    if (nested) return nested;
  }
  return null;
}

/** Находит папку (включая вложенные) по идентификатору. */
export function findFolder(
  tree: FolderTree,
  folderId: string
): FolderNode | null {
  return findFolderInEntries(tree.folders, folderId);
}

/** Собирает все чаты папки, включая вложенные подпапки. */
export function collectFolderChats(folder: FolderNode): ChatEntry[] {
  const chats: ChatEntry[] = [];
  for (const entry of folder.entries) {
    if (entry.kind === "chat") {
      chats.push(entry);
    } else if (entry.kind === "folder") {
      chats.push(...collectFolderChats(entry));
    }
  }
  return chats;
}

/** Подсчитывает количество документов в папке (рекурсивно). */
export function countFolderDocuments(folder: FolderNode): number {
  let count = 0;
  for (const entry of folder.entries) {
    if (entry.kind === "document") {
      count += 1;
    } else if (entry.kind === "folder") {
      count += countFolderDocuments(entry);
    }
  }
  return count;
}

/** Подсчитывает количество чатов в папке (рекурсивно). */
export function countFolderChats(folder: FolderNode): number {
  return collectFolderChats(folder).length;
}

/** Создаёт новую корневую папку с начальным пустым чатом. */
export function createFolder(
  tree: FolderTree,
  input: CreateFolderInput
): { tree: FolderTree; created: FolderNode } {
  const trimmed = input.name.trim() || "Новая папка";
  const now = input.now ?? getNow();
  const id = input.id ?? makeFolderId(tree.folders.map((folder) => folder.id));

  const created: FolderNode = {
    kind: "folder",
    id,
    name: trimmed,
    initials: input.initials ?? trimmed.slice(0, 1).toUpperCase(),
    tone: input.tone ?? "folder",
    pinned: input.pinned ?? false,
    entries: [
      {
        kind: "chat",
        id: `chat-${id}-1`,
        name: "Новый чат",
        lastActivityAt: now,
      },
    ],
  };

  return {
    created,
    tree: {
      ...tree,
      folders: [...tree.folders, created],
    },
  };
}

function mapEntries(
  entries: readonly FolderEntry[],
  transform: (entry: FolderEntry) => FolderEntry
): FolderEntry[] {
  return entries.map((entry) => {
    const next = transform(entry);
    if (next.kind === "folder") {
      return { ...next, entries: mapEntries(next.entries, transform) };
    }
    return next;
  });
}

/** Переименовывает папку (корневую или вложенную). */
export function renameFolder(
  tree: FolderTree,
  folderId: string,
  name: string
): FolderTree {
  const trimmed = name.trim();
  if (!trimmed) return tree;

  return {
    ...tree,
    folders: tree.folders.map((folder) => {
      if (folder.id === folderId) {
        return { ...folder, name: trimmed };
      }
      return {
        ...folder,
        entries: mapEntries(folder.entries, (entry) =>
          entry.kind === "folder" && entry.id === folderId
            ? { ...entry, name: trimmed }
            : entry
        ),
      };
    }),
  };
}

/** Удаляет корневую папку и возвращает снимок дерева для «Отменить». */
export function deleteFolder(
  tree: FolderTree,
  folderId: string
): FolderMutationUndoResult<FolderNode | null> {
  const deleted = tree.folders.find((folder) => folder.id === folderId) ?? null;
  if (!deleted) {
    return { tree, undoTree: tree, item: null };
  }

  return {
    item: deleted,
    undoTree: tree,
    tree: {
      ...tree,
      folders: tree.folders.filter((folder) => folder.id !== folderId),
    },
  };
}

/** Переключает закрепление корневой папки в пикере. */
export function toggleFolderPin(
  tree: FolderTree,
  folderId: string
): FolderTree {
  return {
    ...tree,
    folders: tree.folders.map((folder) =>
      folder.id === folderId ? { ...folder, pinned: !folder.pinned } : folder
    ),
  };
}

function clearUnreadOnChat(chat: ChatEntry): ChatEntry {
  if (chat.status !== "unread") return chat;
  const { status: _removed, ...rest } = chat;
  return rest;
}

/** Снимает статус `unread` с конкретного чата в любой папке или в «Без папки». */
export function markChatRead(tree: FolderTree, chatId: string): FolderTree {
  return {
    folders: tree.folders.map((folder) => ({
      ...folder,
      entries: mapEntries(folder.entries, (entry) =>
        entry.kind === "chat" && entry.id === chatId
          ? clearUnreadOnChat(entry)
          : entry
      ),
    })),
    looseChats: tree.looseChats.map((chat) =>
      chat.id === chatId ? clearUnreadOnChat(chat) : chat
    ),
  };
}

/** Снимает статус `unread` со всех чатов внутри указанной папки. */
export function markFolderRead(tree: FolderTree, folderId: string): FolderTree {
  return {
    ...tree,
    folders: tree.folders.map((folder) => {
      if (folder.id !== folderId) return folder;
      return {
        ...folder,
        entries: mapEntries(folder.entries, (entry) =>
          entry.kind === "chat" ? clearUnreadOnChat(entry) : entry
        ),
      };
    }),
  };
}

/** Подключает базу знаний (`kbId`) к настройкам папки. */
export function attachKnowledgeBaseToFolderSettings(
  list: readonly FolderSettings[],
  folderId: string,
  kbId: string
): FolderSettings[] {
  return list.map((settings) => {
    if (settings.folderId !== folderId || settings.kbIds.includes(kbId)) {
      return settings;
    }
    return { ...settings, kbIds: [...settings.kbIds, kbId] };
  });
}

/** Отвязывает базу знаний (`kbId`) от настроек папки. */
export function detachKnowledgeBaseFromFolderSettings(
  list: readonly FolderSettings[],
  folderId: string,
  kbId: string
): FolderSettings[] {
  return list.map((settings) => {
    if (settings.folderId !== folderId || !settings.kbIds.includes(kbId)) {
      return settings;
    }
    return {
      ...settings,
      kbIds: settings.kbIds.filter((id) => id !== kbId),
    };
  });
}

/** Частично обновляет настройки папки (агент-оркестратор, автодополнение, источники). */
export function updateFolderSettings(
  list: readonly FolderSettings[],
  folderId: string,
  patch: Partial<Omit<FolderSettings, "folderId">>
): FolderSettings[] {
  return list.map((settings) =>
    settings.folderId === folderId ? { ...settings, ...patch } : settings
  );
}

/** Переключает подключение источника (`sourceId`) в настройках папки. */
export function toggleSourceInFolderSettings(
  list: readonly FolderSettings[],
  folderId: string,
  sourceId: string
): FolderSettings[] {
  return list.map((settings) => {
    if (settings.folderId !== folderId) return settings;
    const exists = settings.sourceIds.includes(sourceId);
    return {
      ...settings,
      sourceIds: exists
        ? settings.sourceIds.filter((id) => id !== sourceId)
        : [...settings.sourceIds, sourceId],
    };
  });
}

function filterEntries(
  entries: readonly FolderEntry[],
  predicate: (entry: FolderEntry) => boolean
): FolderEntry[] {
  const result: FolderEntry[] = [];
  for (const entry of entries) {
    if (!predicate(entry)) continue;
    if (entry.kind === "folder") {
      result.push({
        ...entry,
        entries: filterEntries(entry.entries, predicate),
      });
    } else {
      result.push(entry);
    }
  }
  return result;
}

/** Добавляет чат в начало списка записей папки (или в `looseChats` при `folderId === null`). */
export function addChatToFolder(
  tree: FolderTree,
  folderId: string | null,
  chat: ChatEntry
): FolderTree {
  if (folderId === null) {
    return {
      ...tree,
      looseChats: [
        chat,
        ...tree.looseChats.filter((item) => item.id !== chat.id),
      ],
    };
  }
  return {
    ...tree,
    folders: tree.folders.map((folder) => {
      if (folder.id !== folderId) return folder;
      return {
        ...folder,
        entries: [
          chat,
          ...folder.entries.filter(
            (entry) => !(entry.kind === "chat" && entry.id === chat.id)
          ),
        ],
      };
    }),
  };
}

/** Переименовывает чат в дереве папок или свободных чатах. */
export function renameChatInTree(
  tree: FolderTree,
  chatId: string,
  name: string
): FolderTree {
  const trimmed = name.trim();
  if (!trimmed) return tree;
  return {
    folders: tree.folders.map((folder) => ({
      ...folder,
      entries: mapEntries(folder.entries, (entry) =>
        entry.kind === "chat" && entry.id === chatId
          ? { ...entry, name: trimmed }
          : entry
      ),
    })),
    looseChats: tree.looseChats.map((chat) =>
      chat.id === chatId ? { ...chat, name: trimmed } : chat
    ),
  };
}

/** Удаляет чат из дерева папок и свободных чатов. */
export function deleteChatFromTree(
  tree: FolderTree,
  chatId: string
): FolderTree {
  return {
    folders: tree.folders.map((folder) => ({
      ...folder,
      entries: filterEntries(
        folder.entries,
        (entry) => !(entry.kind === "chat" && entry.id === chatId)
      ),
    })),
    looseChats: tree.looseChats.filter((chat) => chat.id !== chatId),
  };
}

/** Заменяет временный идентификатор чата на серверный в папках и свободных чатах. */
export function replaceChatIdInTree(
  tree: FolderTree,
  oldId: string,
  newId: string
): FolderTree {
  const dedupeChats = (entries: readonly FolderEntry[]): FolderEntry[] => {
    const seenChatIds = new Set<string>();
    const result: FolderEntry[] = [];
    for (const entry of entries) {
      if (entry.kind === "folder") {
        result.push({ ...entry, entries: dedupeChats(entry.entries) });
        continue;
      }
      if (entry.kind === "chat") {
        const nextId = entry.id === oldId ? newId : entry.id;
        if (seenChatIds.has(nextId)) continue;
        seenChatIds.add(nextId);
        result.push(entry.id === oldId ? { ...entry, id: newId } : entry);
        continue;
      }
      result.push(entry);
    }
    return result;
  };

  const seenLooseIds = new Set<string>();
  const looseChats: ChatEntry[] = [];
  for (const chat of tree.looseChats) {
    const nextId = chat.id === oldId ? newId : chat.id;
    if (seenLooseIds.has(nextId)) continue;
    seenLooseIds.add(nextId);
    looseChats.push(chat.id === oldId ? { ...chat, id: newId } : chat);
  }

  return {
    folders: tree.folders.map((folder) => ({
      ...folder,
      entries: dedupeChats(folder.entries),
    })),
    looseChats,
  };
}

/** Добавляет документ в начало списка записей папки. */
export function addDocumentToFolder(
  tree: FolderTree,
  folderId: string,
  doc: Extract<FolderEntry, { kind: "document" }>
): FolderTree {
  return {
    ...tree,
    folders: tree.folders.map((folder) => {
      if (folder.id !== folderId) return folder;
      return {
        ...folder,
        entries: [
          doc,
          ...folder.entries.filter(
            (entry) => !(entry.kind === "document" && entry.id === doc.id)
          ),
        ],
      };
    }),
  };
}

/** Переименовывает документ в дереве папок. */
export function renameDocumentInTree(
  tree: FolderTree,
  documentId: string,
  name: string
): FolderTree {
  const trimmed = name.trim();
  if (!trimmed) return tree;
  return {
    ...tree,
    folders: tree.folders.map((folder) => ({
      ...folder,
      entries: mapEntries(folder.entries, (entry) =>
        entry.kind === "document" && entry.id === documentId
          ? { ...entry, name: trimmed }
          : entry
      ),
    })),
  };
}

/** Удаляет документ из дерева папок. */
export function deleteDocumentFromTree(
  tree: FolderTree,
  documentId: string
): FolderTree {
  return {
    ...tree,
    folders: tree.folders.map((folder) => ({
      ...folder,
      entries: filterEntries(
        folder.entries,
        (entry) => !(entry.kind === "document" && entry.id === documentId)
      ),
    })),
  };
}

/** Заменяет временный ID документа в дереве папок на серверный UUID без дубликатов. */
export function replaceDocumentIdInTree(
  tree: FolderTree,
  oldId: string,
  newId: string
): FolderTree {
  const dedupeEntries = (entries: readonly FolderEntry[]): FolderEntry[] => {
    const seen = new Set<string>();
    const result: FolderEntry[] = [];
    for (const entry of entries) {
      if (entry.kind === "document") {
        const nextId = entry.id === oldId ? newId : entry.id;
        if (seen.has(`doc:${nextId}`)) continue;
        seen.add(`doc:${nextId}`);
        result.push(entry.id === oldId ? { ...entry, id: newId } : entry);
      } else if (entry.kind === "folder") {
        result.push({ ...entry, entries: dedupeEntries(entry.entries) });
      } else {
        result.push(entry);
      }
    }
    return result;
  };
  return {
    ...tree,
    folders: tree.folders.map((folder) => ({
      ...folder,
      entries: dedupeEntries(folder.entries),
    })),
  };
}

/** Заменяет временный ID корневой папки на серверный UUID без дубликатов. */
export function replaceFolderIdInTree(
  tree: FolderTree,
  oldId: string,
  newId: string
): FolderTree {
  const seen = new Set<string>();
  const folders: FolderNode[] = [];
  for (const folder of tree.folders) {
    const nextId = folder.id === oldId ? newId : folder.id;
    if (seen.has(nextId)) continue;
    seen.add(nextId);
    folders.push(folder.id === oldId ? { ...folder, id: newId } : folder);
  }
  return { ...tree, folders };
}
