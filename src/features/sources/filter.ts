import type { KnowledgeScope, Source } from "@/features/sources/model";

/** Выбранный фильтр панели: одна область знаний или один тег. */
export type SourceFilter =
  { kind: "scope"; scopeId: string } | { kind: "tag"; tag: string };

export function isInScope(
  source: Pick<Source, "tags">,
  scope: KnowledgeScope
): boolean {
  return (
    source.tags.some((tag) => scope.anyOf.includes(tag)) &&
    !source.tags.some((tag) => scope.exclude.includes(tag))
  );
}

function matches(
  source: Source,
  filter: SourceFilter,
  scopes: KnowledgeScope[]
): boolean {
  switch (filter.kind) {
    case "scope": {
      const scope = scopes.find((item) => item.id === filter.scopeId);
      return scope ? isInScope(source, scope) : true;
    }
    case "tag":
      return source.tags.includes(filter.tag);
  }
}

/** Источники папки (или всей библиотеки при folderId = null) под фильтром. */
export function filterSources(
  sources: Source[],
  folderId: string | null,
  filter: SourceFilter | null,
  scopes: KnowledgeScope[] = []
): Source[] {
  return sources.filter(
    (source) =>
      (folderId === null || source.folderIds.includes(folderId)) &&
      (filter === null || matches(source, filter, scopes))
  );
}

/** Тег подсвечен, если выбран он сам или область, в которую он входит. */
export function isTagActive(
  tag: string,
  filter: SourceFilter | null,
  scopes: KnowledgeScope[]
): boolean {
  if (filter === null) return false;
  switch (filter.kind) {
    case "scope":
      return (
        scopes
          .find((scope) => scope.id === filter.scopeId)
          ?.anyOf.includes(tag) ?? false
      );
    case "tag":
      return filter.tag === tag;
  }
}
