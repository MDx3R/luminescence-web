import type {
  ChatEntry,
  DocumentEntry,
  Folder,
  FolderEntry,
  FolderTree,
} from "@/features/folders/model";

function flatten(entries: FolderEntry[]): FolderEntry[] {
  return entries.flatMap((entry) =>
    entry.kind === "folder" ? [entry, ...flatten(entry.entries)] : [entry]
  );
}

function isChat(entry: FolderEntry): entry is ChatEntry {
  return entry.kind === "chat";
}

function isDocument(entry: FolderEntry): entry is DocumentEntry {
  return entry.kind === "document";
}

/** Чаты папки вместе с вложенными папками. */
export function listFolderChats(folder: Folder): ChatEntry[] {
  return flatten(folder.entries).filter(isChat);
}

/** Все чаты дерева, включая чаты без папки. */
export function listChats(tree: FolderTree): ChatEntry[] {
  return [...flatten(tree.folders).filter(isChat), ...tree.looseChats];
}

/** Документы папки вместе с вложенными папками. */
export function listFolderDocuments(folder: Folder): DocumentEntry[] {
  return flatten(folder.entries).filter(isDocument);
}

/** Все документы во всех папках. */
export function listDocuments(tree: FolderTree): DocumentEntry[] {
  return flatten(tree.folders).filter(isDocument);
}

/** Папка верхнего уровня, в которой лежит чат или документ. */
export function findTopFolder(
  tree: FolderTree,
  entryId: string
): Folder | undefined {
  return tree.folders.find((folder) =>
    flatten(folder.entries).some((entry) => entry.id === entryId)
  );
}

/** Папки от верхнего уровня до записи; пусто, если запись не в папке. */
export function listAncestors(tree: FolderTree, entryId: string): Folder[] {
  function walk(folders: Folder[]): Folder[] | null {
    for (const folder of folders) {
      if (folder.entries.some((entry) => entry.id === entryId)) return [folder];
      const subfolders = folder.entries.filter(
        (entry): entry is Folder => entry.kind === "folder"
      );
      const inner = walk(subfolders);
      if (inner) return [folder, ...inner];
    }
    return null;
  }
  return walk(tree.folders) ?? [];
}

/**
 * Где лежит запись: папка верхнего уровня и путь внутри неё.
 * «Главы/Глава 1» → папка «ML-курсовая», путь ["Главы"].
 */
export function locateEntry(
  tree: FolderTree,
  entryId: string
): { folder: Folder; path: string[] } | undefined {
  const [folder, ...subfolders] = listAncestors(tree, entryId);
  if (!folder) return undefined;
  return { folder, path: subfolders.map((subfolder) => subfolder.name) };
}

/** Последний активный обычный чат папки: его открывает панель рядом с документом. */
export function findLatestChat(folder: Folder): ChatEntry | undefined {
  let latest: ChatEntry | undefined;
  for (const chat of listFolderChats(folder)) {
    if (chat.startedFromGraph || !chat.lastActivityAt) continue;
    if (
      !latest?.lastActivityAt ||
      chat.lastActivityAt > latest.lastActivityAt
    ) {
      latest = chat;
    }
  }
  return latest;
}

/** Недавние обычные чаты всего дерева, последний активный первым. */
export function listRecentChats(tree: FolderTree, count: number): ChatEntry[] {
  return listChats(tree)
    .filter((chat) => !chat.startedFromGraph && chat.lastActivityAt)
    .sort((a, b) =>
      (b.lastActivityAt ?? "").localeCompare(a.lastActivityAt ?? "")
    )
    .slice(0, count);
}

/** Дерево с изменённым чатом; остальные записи остаются теми же объектами. */
export function updateChat(
  tree: FolderTree,
  chatId: string,
  patch: Partial<Omit<ChatEntry, "kind" | "id">>
): FolderTree {
  const updateChatEntry = (chat: ChatEntry): ChatEntry =>
    chat.id === chatId ? { ...chat, ...patch } : chat;
  const updateEntry = (entry: FolderEntry): FolderEntry => {
    if (entry.kind === "folder") return updateFolder(entry);
    return entry.kind === "chat" ? updateChatEntry(entry) : entry;
  };
  const updateFolder = (folder: Folder): Folder => ({
    ...folder,
    entries: folder.entries.map(updateEntry),
  });
  return {
    folders: tree.folders.map(updateFolder),
    looseChats: tree.looseChats.map(updateChatEntry),
  };
}
