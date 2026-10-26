import { queryOptions } from "@tanstack/react-query";

import type { KnowledgeScope, Source } from "@/features/sources/model";
import { respond } from "@/mocks/respond";
import { KNOWLEDGE_SCOPES, LIBRARY_TAGS, SOURCES } from "@/mocks/sources";

export function fetchSources(): Promise<Source[]> {
  return respond(SOURCES);
}

function fetchKnowledgeScopes(): Promise<KnowledgeScope[]> {
  return respond(KNOWLEDGE_SCOPES);
}

function fetchLibraryTags(): Promise<string[]> {
  return respond(LIBRARY_TAGS);
}

export const sourceQueries = {
  all: () => ["sources"] as const,
  list: () =>
    queryOptions({
      queryKey: [...sourceQueries.all(), "list"],
      queryFn: fetchSources,
    }),
  scopes: () =>
    queryOptions({
      queryKey: [...sourceQueries.all(), "scopes"],
      queryFn: fetchKnowledgeScopes,
    }),
  tags: () =>
    queryOptions({
      queryKey: [...sourceQueries.all(), "tags"],
      queryFn: fetchLibraryTags,
    }),
};
