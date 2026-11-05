import type { Folder, FolderEntry, FolderTree } from "@/features/folders/model";

function includesQuery(name: string, query: string): boolean {
  return name.toLocaleLowerCase("ru").includes(query);
}

function filterEntries(entries: FolderEntry[], query: string): FolderEntry[] {
  const kept: FolderEntry[] = [];
  for (const entry of entries) {
    if (entry.kind === "folder") {
      if (includesQuery(entry.name, query)) {
        kept.push(entry);
        continue;
      }
      const nested = filterEntries(entry.entries, query);
      if (nested.length > 0) kept.push({ ...entry, entries: nested });
      continue;
    }
    if (includesQuery(entry.name, query)) kept.push(entry);
  }
  return kept;
}

function filterFolders(folders: Folder[], query: string): Folder[] {
  const kept: Folder[] = [];
  for (const folder of folders) {
    if (includesQuery(folder.name, query)) {
      kept.push(folder);
      continue;
    }
    const entries = filterEntries(folder.entries, query);
    if (entries.length > 0) kept.push({ ...folder, entries });
  }
  return kept;
}

/**
 * Оставляет папки и чаты, в названии которых есть запрос.
 * Папка с подходящим названием остаётся целиком: внутри видны её чаты.
 * Иначе остаётся только ветка до совпавшего чата, документа или вложенной папки.
 * Пустой запрос возвращает то же дерево.
 */
export function filterFolderTree(tree: FolderTree, query: string): FolderTree {
  const normalized = query.trim().toLocaleLowerCase("ru");
  if (!normalized) return tree;
  return {
    folders: filterFolders(tree.folders, normalized),
    looseChats: tree.looseChats.filter((chat) =>
      includesQuery(chat.name, normalized)
    ),
  };
}

/** Id папок в уже отфильтрованном дереве: их надо раскрыть, чтобы совпадения были видны. */
export function folderIds(tree: FolderTree): string[] {
  const ids: string[] = [];
  const walk = (folders: Folder[]) => {
    for (const folder of folders) {
      ids.push(folder.id);
      walk(
        folder.entries.filter(
          (entry): entry is Folder => entry.kind === "folder"
        )
      );
    }
  };
  walk(tree.folders);
  return ids;
}

/**
 * Раскрыть или свернуть папку в панели.
 * Адрес страницы возвращается без изменений: у папки нет своего экрана.
 */
export function toggleFolderOpen(
  expandedIds: ReadonlySet<string>,
  folderId: string,
  pathname: string
): { expandedIds: ReadonlySet<string>; pathname: string } {
  const next = new Set(expandedIds);
  if (next.has(folderId)) next.delete(folderId);
  else next.add(folderId);
  return { expandedIds: next, pathname };
}
