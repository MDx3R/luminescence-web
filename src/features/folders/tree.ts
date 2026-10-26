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

/** Чаты папки вместе с вложенными папками. */
export function listFolderChats(folder: Folder): ChatEntry[] {
  return flatten(folder.entries).filter(isChat);
}

/** Все чаты дерева, включая чаты без папки. */
export function listChats(tree: FolderTree): ChatEntry[] {
  return [...flatten(tree.folders).filter(isChat), ...tree.looseChats];
}

/** Все документы во всех папках. */
export function listDocuments(tree: FolderTree): DocumentEntry[] {
  return flatten(tree.folders).filter(
    (entry): entry is DocumentEntry => entry.kind === "document"
  );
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
