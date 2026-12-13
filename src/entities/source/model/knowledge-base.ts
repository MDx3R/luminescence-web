import { getNow } from "@/shared/lib/clock";

import type {
  KnowledgeBase,
  Source,
  SourceLibrarySnapshot,
  SourceMutationUndoResult,
} from "./types";

export interface CreateKnowledgeBaseInput {
  id?: string;
  name: string;
  description?: string;
  folderIds?: string[];
  now?: string;
}

export interface DuplicateKnowledgeBaseOptions {
  id?: string;
  name?: string;
  now?: string;
}

function makeSlugId(prefix: string, existingIds: readonly string[]): string {
  const existing = new Set(existingIds);
  let index = existing.size + 1;
  let candidate = `${prefix}-${index}`;
  while (existing.has(candidate)) {
    index += 1;
    candidate = `${prefix}-${index}`;
  }
  return candidate;
}

function uniqueIds(ids: readonly string[]): string[] {
  return Array.from(new Set(ids));
}

/** Создаёт новую базу знаний в снимке библиотеки. */
export function createKnowledgeBase(
  snapshot: SourceLibrarySnapshot,
  input: CreateKnowledgeBaseInput
): { snapshot: SourceLibrarySnapshot; created: KnowledgeBase } {
  const trimmed = input.name.trim();
  const now = input.now ?? getNow();
  const id =
    input.id ??
    makeSlugId(
      "kb",
      snapshot.knowledgeBases.map((kb) => kb.id)
    );

  const created: KnowledgeBase = {
    id,
    name: trimmed || "Новая база знаний",
    description: input.description?.trim() || undefined,
    folderIds: uniqueIds(input.folderIds ?? []),
    createdAt: now,
    updatedAt: now,
  };

  return {
    created,
    snapshot: {
      ...snapshot,
      knowledgeBases: [...snapshot.knowledgeBases, created],
    },
  };
}

/** Переименовывает базу знаний. Пустое имя оставляет снимок без изменений. */
export function renameKnowledgeBase(
  snapshot: SourceLibrarySnapshot,
  kbId: string,
  name: string,
  now: string = getNow()
): SourceLibrarySnapshot {
  const trimmed = name.trim();
  if (!trimmed) return snapshot;

  let changed = false;
  const knowledgeBases = snapshot.knowledgeBases.map((kb) => {
    if (kb.id !== kbId) return kb;
    changed = true;
    return { ...kb, name: trimmed, updatedAt: now };
  });

  return changed ? { ...snapshot, knowledgeBases } : snapshot;
}

/**
 * Дублирует базу знаний: копирует связи с источниками (`kbIds`) без
 * дублирования самих файлов-источников и возвращает снимок для «Отменить».
 */
export function duplicateKnowledgeBase(
  snapshot: SourceLibrarySnapshot,
  kbId: string,
  options: DuplicateKnowledgeBaseOptions = {}
): SourceMutationUndoResult<KnowledgeBase | null> {
  const original = snapshot.knowledgeBases.find((kb) => kb.id === kbId);
  if (!original) {
    return { snapshot, undoSnapshot: snapshot, item: null };
  }

  const now = options.now ?? getNow();
  const newId =
    options.id ??
    makeSlugId(
      `${original.id}-copy`,
      snapshot.knowledgeBases.map((kb) => kb.id)
    );

  const created: KnowledgeBase = {
    id: newId,
    name: options.name?.trim() || `${original.name} (копия)`,
    description: original.description,
    folderIds: [...original.folderIds],
    createdAt: now,
    updatedAt: now,
  };

  const originalIndex = snapshot.knowledgeBases.findIndex(
    (kb) => kb.id === kbId
  );
  const knowledgeBases = [
    ...snapshot.knowledgeBases.slice(0, originalIndex + 1),
    created,
    ...snapshot.knowledgeBases.slice(originalIndex + 1),
  ];

  // Копируем только принадлежность к базе, не создавая копий самих источников.
  const sources = snapshot.sources.map((source) =>
    source.kbIds.includes(kbId)
      ? { ...source, kbIds: uniqueIds([...source.kbIds, newId]) }
      : source
  );

  return {
    item: created,
    undoSnapshot: snapshot,
    snapshot: {
      ...snapshot,
      knowledgeBases,
      sources,
    },
  };
}

/**
 * Удаляет базу знаний и отвязывает её от всех источников (сами источники
 * остаются в «Все источники»). Возвращает снимок для «Отменить».
 */
export function deleteKnowledgeBase(
  snapshot: SourceLibrarySnapshot,
  kbId: string
): SourceMutationUndoResult<KnowledgeBase | null> {
  const deleted = snapshot.knowledgeBases.find((kb) => kb.id === kbId) ?? null;
  if (!deleted) {
    return { snapshot, undoSnapshot: snapshot, item: null };
  }

  return {
    item: deleted,
    undoSnapshot: snapshot,
    snapshot: {
      ...snapshot,
      knowledgeBases: snapshot.knowledgeBases.filter((kb) => kb.id !== kbId),
      sources: snapshot.sources.map((source) =>
        source.kbIds.includes(kbId)
          ? { ...source, kbIds: source.kbIds.filter((id) => id !== kbId) }
          : source
      ),
    },
  };
}

/** Подключает источник к базе знаний (многие-ко-многим, без дублирования). */
export function attachSourceToKnowledgeBase(
  snapshot: SourceLibrarySnapshot,
  sourceId: string,
  kbId: string,
  now: string = getNow()
): SourceLibrarySnapshot {
  const kbExists = snapshot.knowledgeBases.some((kb) => kb.id === kbId);
  if (!kbExists) return snapshot;

  let changed = false;
  const sources = snapshot.sources.map((source) => {
    if (source.id !== sourceId || source.kbIds.includes(kbId)) return source;
    changed = true;
    return {
      ...source,
      kbIds: [...source.kbIds, kbId],
      updatedAt: now,
    };
  });

  return changed ? { ...snapshot, sources } : snapshot;
}

/** Отвязывает источник от базы знаний (сам источник остаётся в библиотеке). */
export function detachSourceFromKnowledgeBase(
  snapshot: SourceLibrarySnapshot,
  sourceId: string,
  kbId: string,
  now: string = getNow()
): SourceLibrarySnapshot {
  let changed = false;
  const sources = snapshot.sources.map((source) => {
    if (source.id !== sourceId || !source.kbIds.includes(kbId)) return source;
    changed = true;
    return {
      ...source,
      kbIds: source.kbIds.filter((id) => id !== kbId),
      updatedAt: now,
    };
  });

  return changed ? { ...snapshot, sources } : snapshot;
}

/** Подключает базу знаний к папке по её внешнему `folderId`. */
export function attachKnowledgeBaseToFolder(
  snapshot: SourceLibrarySnapshot,
  kbId: string,
  folderId: string,
  now: string = getNow()
): SourceLibrarySnapshot {
  let changed = false;
  const knowledgeBases = snapshot.knowledgeBases.map((kb) => {
    if (kb.id !== kbId || kb.folderIds.includes(folderId)) return kb;
    changed = true;
    return {
      ...kb,
      folderIds: [...kb.folderIds, folderId],
      updatedAt: now,
    };
  });

  return changed ? { ...snapshot, knowledgeBases } : snapshot;
}

/** Отвязывает базу знаний от папки. */
export function detachKnowledgeBaseFromFolder(
  snapshot: SourceLibrarySnapshot,
  kbId: string,
  folderId: string,
  now: string = getNow()
): SourceLibrarySnapshot {
  let changed = false;
  const knowledgeBases = snapshot.knowledgeBases.map((kb) => {
    if (kb.id !== kbId || !kb.folderIds.includes(folderId)) return kb;
    changed = true;
    return {
      ...kb,
      folderIds: kb.folderIds.filter((id) => id !== folderId),
      updatedAt: now,
    };
  });

  return changed ? { ...snapshot, knowledgeBases } : snapshot;
}

/** Возвращает источники, входящие в указанную базу знаний. */
export function sourcesInKnowledgeBase(
  sources: readonly Source[],
  kbId: string
): Source[] {
  return sources.filter((source) => source.kbIds.includes(kbId));
}

/** Подсчитывает количество источников в базе знаний. */
export function countSourcesInKnowledgeBase(
  sources: readonly Source[],
  kbId: string
): number {
  return sourcesInKnowledgeBase(sources, kbId).length;
}
