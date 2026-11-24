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

/** Последний активный чат папки: его открывает панель рядом с документом. */
export function findLatestChat(folder: Folder): ChatEntry | undefined {
  let latest: ChatEntry | undefined;
  for (const chat of listFolderChats(folder)) {
    if (!chat.lastActivityAt) continue;
    if (
      !latest?.lastActivityAt ||
      chat.lastActivityAt > latest.lastActivityAt
    ) {
      latest = chat;
    }
  }
  return latest;
}

/** Недавние чаты всего дерева, последний активный первым. */
export function listRecentChats(tree: FolderTree, count: number): ChatEntry[] {
  return listChats(tree)
    .filter((chat) => chat.lastActivityAt)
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
    ...tree,
    folders: tree.folders.map(updateFolder),
    looseChats: tree.looseChats.map(updateChatEntry),
  };
}

/** Где лежала удалённая запись: по этому месту её возвращает «Отменить». */
export type TreeRemoval = {
  entry: FolderEntry;
  /** null — верхний уровень: папка или чат без папки. */
  parentId: string | null;
  index: number;
};

/** Папка и все вложенные папки после update; записи вне папок не меняются. */
function mapFolder(folder: Folder, update: (folder: Folder) => Folder): Folder {
  const updated = update(folder);
  return {
    ...updated,
    entries: updated.entries.map((entry) =>
      entry.kind === "folder" ? mapFolder(entry, update) : entry
    ),
  };
}

/** Дерево без записи и место, где она лежала; null, если записи нет. */
export function removeEntry(
  tree: FolderTree,
  entryId: string
): { tree: FolderTree; removal: TreeRemoval } | null {
  const topIndex = tree.folders.findIndex((folder) => folder.id === entryId);
  const topFolder = tree.folders[topIndex];
  if (topFolder) {
    return {
      tree: { ...tree, folders: tree.folders.toSpliced(topIndex, 1) },
      removal: { entry: topFolder, parentId: null, index: topIndex },
    };
  }
  const looseIndex = tree.looseChats.findIndex((chat) => chat.id === entryId);
  const looseChat = tree.looseChats[looseIndex];
  if (looseChat) {
    return {
      tree: { ...tree, looseChats: tree.looseChats.toSpliced(looseIndex, 1) },
      removal: { entry: looseChat, parentId: null, index: looseIndex },
    };
  }
  let removal: TreeRemoval | null = null;
  const folders = tree.folders.map((top) =>
    mapFolder(top, (folder) => {
      const index = folder.entries.findIndex((entry) => entry.id === entryId);
      const entry = folder.entries[index];
      if (index < 0 || !entry) return folder;
      removal = { entry, parentId: folder.id, index };
      return { ...folder, entries: folder.entries.toSpliced(index, 1) };
    })
  );
  return removal ? { tree: { ...tree, folders }, removal } : null;
}

/** Возвращает удалённую запись на прежнее место. */
export function restoreEntry(
  tree: FolderTree,
  { entry, parentId, index }: TreeRemoval
): FolderTree {
  if (parentId === null) {
    return entry.kind === "folder"
      ? { ...tree, folders: tree.folders.toSpliced(index, 0, entry) }
      : entry.kind === "chat"
        ? { ...tree, looseChats: tree.looseChats.toSpliced(index, 0, entry) }
        : tree;
  }
  return {
    ...tree,
    folders: tree.folders.map((top) =>
      mapFolder(top, (folder) =>
        folder.id === parentId
          ? { ...folder, entries: folder.entries.toSpliced(index, 0, entry) }
          : folder
      )
    ),
  };
}

/** Папка по id на любом уровне; нет, если id не папка. */
export function findFolder(
  tree: FolderTree,
  folderId: string
): Folder | undefined {
  function walk(folders: readonly Folder[]): Folder | undefined {
    for (const folder of folders) {
      if (folder.id === folderId) return folder;
      const nested = folder.entries.filter(
        (entry): entry is Folder => entry.kind === "folder"
      );
      const found = walk(nested);
      if (found) return found;
    }
    return undefined;
  }
  return walk(tree.folders);
}

/**
 * Вставляет запись. parentId null — папка на верхний уровень или чат без папки.
 * Индекс зажимается в границы списка. Чужой parentId дерево не меняет.
 */
export function insertEntry(
  tree: FolderTree,
  parentId: string | null,
  entry: FolderEntry,
  index = 0
): FolderTree {
  if (parentId === null) {
    if (entry.kind === "folder") {
      const at = clampIndex(index, tree.folders.length);
      return { ...tree, folders: tree.folders.toSpliced(at, 0, entry) };
    }
    if (entry.kind === "chat") {
      const at = clampIndex(index, tree.looseChats.length);
      return { ...tree, looseChats: tree.looseChats.toSpliced(at, 0, entry) };
    }
    return tree;
  }
  let inserted = false;
  const folders = tree.folders.map((top) =>
    mapFolder(top, (folder) => {
      if (folder.id !== parentId || inserted) return folder;
      inserted = true;
      const at = clampIndex(index, folder.entries.length);
      return { ...folder, entries: folder.entries.toSpliced(at, 0, entry) };
    })
  );
  return inserted ? { ...tree, folders } : tree;
}

function clampIndex(index: number, length: number): number {
  return Math.min(Math.max(index, 0), length);
}

/** Дерево с переименованной папкой, чатом или документом. */
export function renameEntry(
  tree: FolderTree,
  entryId: string,
  name: string
): FolderTree {
  const rename = <Entry extends FolderEntry>(entry: Entry): Entry =>
    entry.id === entryId ? { ...entry, name } : entry;
  return {
    ...tree,
    folders: tree.folders.map((top) =>
      mapFolder(rename(top), (folder) => ({
        ...folder,
        entries: folder.entries.map(rename),
      }))
    ),
    looseChats: tree.looseChats.map(rename),
  };
}
