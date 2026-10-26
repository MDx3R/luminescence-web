import type { KnowledgeScope, Source } from "@/features/sources/model";

export type SourceFilter =
  { kind: "scope"; scope: KnowledgeScope } | { kind: "tag"; tag: string };

export function isInScope(source: Source, scope: KnowledgeScope): boolean {
  return (
    source.tags.some((tag) => scope.anyOf.includes(tag)) &&
    !source.tags.some((tag) => scope.exclude.includes(tag))
  );
}

function matches(source: Source, filter: SourceFilter): boolean {
  switch (filter.kind) {
    case "scope":
      return isInScope(source, filter.scope);
    case "tag":
      return source.tags.includes(filter.tag);
  }
}

/** Источники папки (или всей библиотеки при folderId = null) под фильтром. */
export function filterSources(
  sources: Source[],
  folderId: string | null,
  filter: SourceFilter | null
): Source[] {
  return sources.filter(
    (source) =>
      (folderId === null || source.folderIds.includes(folderId)) &&
      (filter === null || matches(source, filter))
  );
}

/** Тег подсвечен, если выбран он сам или область, в которую он входит. */
export function isTagActive(tag: string, filter: SourceFilter | null): boolean {
  if (filter === null) return false;
  switch (filter.kind) {
    case "scope":
      return filter.scope.anyOf.includes(tag);
    case "tag":
      return filter.tag === tag;
  }
}
