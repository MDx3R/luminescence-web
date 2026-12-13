import { queryOptions } from "@tanstack/react-query";

import type {
  KnowledgeBase,
  Source,
  SourceLibrarySnapshot,
  SourceTag,
} from "@/entities/source/model/types";
import { respond } from "@/shared/api/respond";

import {
  MOCK_KNOWLEDGE_BASES,
  MOCK_SOURCE_LIBRARY,
  MOCK_SOURCES,
  MOCK_SOURCE_TAGS,
} from "./mocks/sources";

/** Иерархические ключи TanStack Query для сущности источников и баз знаний. */
export const sourceKeys = {
  all: ["sources"] as const,
  library: () => [...sourceKeys.all, "library"] as const,
  lists: () => [...sourceKeys.all, "list"] as const,
  detail: (id: string) => [...sourceKeys.all, "detail", id] as const,
  knowledgeBases: () => [...sourceKeys.all, "knowledge-bases"] as const,
  tags: () => [...sourceKeys.all, "tags"] as const,
};

/** Единый снимок 3-зонной библиотеки: базы знаний, плоские теги и источники. */
export function sourceLibraryQueryOptions() {
  return queryOptions<SourceLibrarySnapshot>({
    queryKey: sourceKeys.library(),
    queryFn: () => respond(MOCK_SOURCE_LIBRARY),
  });
}

/** Список всех источников библиотеки. */
export function sourcesQueryOptions() {
  return queryOptions<Source[]>({
    queryKey: sourceKeys.lists(),
    queryFn: () => respond(MOCK_SOURCES),
  });
}

/** Один источник по идентификатору (или `null`, если не найден). */
export function sourceQueryOptions(id: string) {
  return queryOptions<Source | null>({
    queryKey: sourceKeys.detail(id),
    queryFn: () =>
      respond(MOCK_SOURCES.find((source) => source.id === id) ?? null),
  });
}

/** Список баз знаний. */
export function knowledgeBasesQueryOptions() {
  return queryOptions<KnowledgeBase[]>({
    queryKey: sourceKeys.knowledgeBases(),
    queryFn: () => respond(MOCK_KNOWLEDGE_BASES),
  });
}

/** Словарь плоских тегов библиотеки. */
export function sourceTagsQueryOptions() {
  return queryOptions<SourceTag[]>({
    queryKey: sourceKeys.tags(),
    queryFn: () => respond(MOCK_SOURCE_TAGS),
  });
}
