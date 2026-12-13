import { getNow } from "@/shared/lib/clock";

import type {
  Source,
  SourceLibrarySnapshot,
  SourceMutationUndoResult,
  SourceTag,
} from "./types";

/** Приводит имя плоского тега к каноническому виду без ведущего `#`. */
export function normalizeTagName(raw: string): string {
  return raw.trim().replace(/^#+/, "").trim().toLowerCase();
}

/** Форматирует имя тега для показа пользователю (`#препринт`). */
export function formatTagHash(tag: string): string {
  const normalized = normalizeTagName(tag);
  return normalized ? `#${normalized}` : "";
}

function nextTagId(existing: readonly SourceTag[]): string {
  const ids = new Set(existing.map((tag) => tag.id));
  let index = existing.length;
  let candidate = `g${index}`;
  while (ids.has(candidate)) {
    index += 1;
    candidate = `g${index}`;
  }
  return candidate;
}

/** Добавляет плоский тег в словарь библиотеки (идемпотентно). */
export function addTag(
  snapshot: SourceLibrarySnapshot,
  rawName: string,
  id?: string
): { snapshot: SourceLibrarySnapshot; tag: SourceTag | null } {
  const name = normalizeTagName(rawName);
  if (!name) return { snapshot, tag: null };

  const existing = snapshot.tags.find((tag) => tag.name === name);
  if (existing) {
    return { snapshot, tag: existing };
  }

  const tag: SourceTag = {
    id: id ?? nextTagId(snapshot.tags),
    name,
  };

  return {
    tag,
    snapshot: {
      ...snapshot,
      tags: [...snapshot.tags, tag],
    },
  };
}

/** Переименовывает тег в словаре и на всех источниках, объединяя дубликаты. */
export function renameTag(
  snapshot: SourceLibrarySnapshot,
  rawOldName: string,
  rawNewName: string
): SourceLibrarySnapshot {
  const oldName = normalizeTagName(rawOldName);
  const newName = normalizeTagName(rawNewName);
  if (!oldName || !newName || oldName === newName) return snapshot;

  const hasOld = snapshot.tags.some((tag) => tag.name === oldName);
  if (!hasOld) return snapshot;

  const targetExists = snapshot.tags.some((tag) => tag.name === newName);
  const tags = targetExists
    ? snapshot.tags.filter((tag) => tag.name !== oldName)
    : snapshot.tags.map((tag) =>
        tag.name === oldName ? { ...tag, name: newName } : tag
      );

  const sources = snapshot.sources.map((source) => {
    if (!source.tags.includes(oldName)) return source;
    const replaced = source.tags.map((t) => (t === oldName ? newName : t));
    return { ...source, tags: Array.from(new Set(replaced)) };
  });

  return { ...snapshot, tags, sources };
}

/**
 * Удаляет тег из словаря и снимает его со всех источников,
 * возвращая снимок для «Отменить».
 */
export function deleteTag(
  snapshot: SourceLibrarySnapshot,
  rawName: string
): SourceMutationUndoResult<SourceTag | null> {
  const name = normalizeTagName(rawName);
  const deleted = snapshot.tags.find((tag) => tag.name === name) ?? null;
  if (!deleted) {
    return { snapshot, undoSnapshot: snapshot, item: null };
  }

  return {
    item: deleted,
    undoSnapshot: snapshot,
    snapshot: {
      ...snapshot,
      tags: snapshot.tags.filter((tag) => tag.name !== name),
      sources: snapshot.sources.map((source) =>
        source.tags.includes(name)
          ? { ...source, tags: source.tags.filter((t) => t !== name) }
          : source
      ),
    },
  };
}

/** Назначает плоский тег источнику (автоматически регистрируя его в словаре). */
export function addTagToSource(
  snapshot: SourceLibrarySnapshot,
  sourceId: string,
  rawTagName: string,
  now: string = getNow()
): SourceLibrarySnapshot {
  const name = normalizeTagName(rawTagName);
  if (!name) return snapshot;

  const { snapshot: withTag } = addTag(snapshot, name);
  let changed = false;
  const sources = withTag.sources.map((source) => {
    if (source.id !== sourceId || source.tags.includes(name)) return source;
    changed = true;
    return {
      ...source,
      tags: [...source.tags, name],
      updatedAt: now,
    };
  });

  if (!changed) return withTag;
  return { ...withTag, sources };
}

/** Снимает тег с источника (сам тег остаётся в словаре библиотеки). */
export function removeTagFromSource(
  snapshot: SourceLibrarySnapshot,
  sourceId: string,
  rawTagName: string,
  now: string = getNow()
): SourceLibrarySnapshot {
  const name = normalizeTagName(rawTagName);
  if (!name) return snapshot;

  let changed = false;
  const sources = snapshot.sources.map((source) => {
    if (source.id !== sourceId || !source.tags.includes(name)) return source;
    changed = true;
    return {
      ...source,
      tags: source.tags.filter((t) => t !== name),
      updatedAt: now,
    };
  });

  return changed ? { ...snapshot, sources } : snapshot;
}

/** Фильтрует источники по активному плоскому тегу (`#тег` или `тег`). */
export function filterSourcesByTag(
  sources: readonly Source[],
  activeTag: string | null
): Source[] {
  if (!activeTag) return [...sources];
  const normalized = normalizeTagName(activeTag);
  if (!normalized) return [...sources];
  return sources.filter((source) => source.tags.includes(normalized));
}

/** Подсчитывает количество источников с указанным тегом. */
export function countSourcesByTag(
  sources: readonly Source[],
  rawTagName: string
): number {
  const normalized = normalizeTagName(rawTagName);
  if (!normalized) return 0;
  return sources.filter((source) => source.tags.includes(normalized)).length;
}
