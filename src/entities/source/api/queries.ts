import { queryOptions } from "@tanstack/react-query";

import type {
  KnowledgeBase,
  Source,
  SourceLibrarySnapshot,
  SourceTag,
} from "@/entities/source/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { hasSessionToken } from "@/shared/api/token-storage";

import { mapLuminarySource, type LuminarySourceDto } from "./mappers";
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

/** Единый снимок библиотеки источников (`GET /api/v1/sources/` в режиме Luminary). */
export function sourceLibraryQueryOptions() {
  return queryOptions<SourceLibrarySnapshot>({
    queryKey: sourceKeys.library(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_SOURCE_LIBRARY);
      }
      if (!hasSessionToken()) {
        return { knowledgeBases: [], tags: [], sources: [] };
      }
      const list = await apiRequest<LuminarySourceDto[]>("/api/v1/sources/");
      return {
        knowledgeBases: [],
        tags: [],
        sources: list.map(mapLuminarySource),
      };
    },
  });
}

/** Список всех источников библиотеки (`GET /api/v1/sources/`). */
export function sourcesQueryOptions() {
  return queryOptions<Source[]>({
    queryKey: sourceKeys.lists(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_SOURCES);
      }
      if (!hasSessionToken()) {
        return [];
      }
      const list = await apiRequest<LuminarySourceDto[]>("/api/v1/sources/");
      return list.map(mapLuminarySource);
    },
  });
}

/** Один источник по идентификатору (`GET /api/v1/sources/{source_id}`). */
export function sourceQueryOptions(id: string) {
  return queryOptions<Source | null>({
    queryKey: sourceKeys.detail(id),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_SOURCES.find((source) => source.id === id) ?? null);
      }
      if (!hasSessionToken()) {
        return null;
      }
      try {
        const dto = await apiRequest<LuminarySourceDto>(
          `/api/v1/sources/${encodeURIComponent(id)}`
        );
        return mapLuminarySource(dto);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}

/** Список баз знаний (в MVP Luminary базы знаний не используются). */
export function knowledgeBasesQueryOptions() {
  return queryOptions<KnowledgeBase[]>({
    queryKey: sourceKeys.knowledgeBases(),
    queryFn: () =>
      isApiEnabled() ? Promise.resolve([]) : respond(MOCK_KNOWLEDGE_BASES),
  });
}

/** Словарь плоских тегов библиотеки (в MVP Luminary теги не используются). */
export function sourceTagsQueryOptions() {
  return queryOptions<SourceTag[]>({
    queryKey: sourceKeys.tags(),
    queryFn: () =>
      isApiEnabled() ? Promise.resolve([]) : respond(MOCK_SOURCE_TAGS),
  });
}
