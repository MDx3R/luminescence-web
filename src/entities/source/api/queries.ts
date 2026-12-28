import { queryOptions } from "@tanstack/react-query";

import type {
  KnowledgeBase,
  Source,
  SourceLibrarySnapshot,
  SourceTag,
} from "@/entities/source/model/types";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";

import {
  mapApiSource,
  type ApiSourceContentDto,
  type ApiSourceDto,
} from "./mappers";
import {
  MOCK_KNOWLEDGE_BASES,
  MOCK_SOURCE_LIBRARY,
  MOCK_SOURCES,
  MOCK_SOURCE_TAGS,
} from "./mocks/sources";

const SOURCE_POLL_INTERVAL_MS = 2000;

/** Иерархические ключи TanStack Query для сущности источников и баз знаний. */
export const sourceKeys = {
  all: ["sources"] as const,
  library: () => [...sourceKeys.all, "library"] as const,
  lists: () => [...sourceKeys.all, "list"] as const,
  detail: (id: string) => [...sourceKeys.all, "detail", id] as const,
  knowledgeBases: () => [...sourceKeys.all, "knowledge-bases"] as const,
  tags: () => [...sourceKeys.all, "tags"] as const,
};

/** Единый снимок библиотеки источников (`GET /api/v1/sources` с polling при индексации). */
export function sourceLibraryQueryOptions() {
  return queryOptions<SourceLibrarySnapshot>({
    queryKey: sourceKeys.library(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_SOURCE_LIBRARY);
      }
      const list = await apiRequest<ApiSourceDto[]>("/api/v1/sources");
      return {
        knowledgeBases: [],
        tags: [],
        sources: list.map((item) => mapApiSource(item)),
      };
    },
    refetchInterval: (query) => {
      if (!isApiEnabled()) return false;
      const hasIndexing = query.state.data?.sources.some(
        (item) => item.status === "indexing"
      );
      return hasIndexing ? SOURCE_POLL_INTERVAL_MS : false;
    },
  });
}

/** Список всех источников библиотеки (`GET /api/v1/sources` с polling при индексации). */
export function sourcesQueryOptions() {
  return queryOptions<Source[]>({
    queryKey: sourceKeys.lists(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_SOURCES);
      }
      const list = await apiRequest<ApiSourceDto[]>("/api/v1/sources");
      return list.map((item) => mapApiSource(item));
    },
    refetchInterval: (query) => {
      if (!isApiEnabled()) return false;
      const hasIndexing = query.state.data?.some(
        (item) => item.status === "indexing"
      );
      return hasIndexing ? SOURCE_POLL_INTERVAL_MS : false;
    },
  });
}

/** Один источник по идентификатору (`GET /api/v1/sources/{id}` + `/content`). */
export function sourceQueryOptions(id: string) {
  return queryOptions<Source | null>({
    queryKey: sourceKeys.detail(id),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_SOURCES.find((source) => source.id === id) ?? null);
      }
      if (!isUuid(id)) return null;
      const encodedId = encodeURIComponent(id);
      try {
        const [dto, content] = await Promise.all([
          apiRequest<ApiSourceDto>(`/api/v1/sources/${encodedId}`),
          apiRequest<ApiSourceContentDto>(
            `/api/v1/sources/${encodedId}/content`
          ).catch(() => null),
        ]);
        return mapApiSource(dto, content);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    refetchInterval: (query) => {
      if (!isApiEnabled()) return false;
      return query.state.data?.status === "indexing"
        ? SOURCE_POLL_INTERVAL_MS
        : false;
    },
  });
}

/** Список баз знаний (в MVP базы знаний не используются). */
export function knowledgeBasesQueryOptions() {
  return queryOptions<KnowledgeBase[]>({
    queryKey: sourceKeys.knowledgeBases(),
    queryFn: () =>
      isApiEnabled() ? Promise.resolve([]) : respond(MOCK_KNOWLEDGE_BASES),
  });
}

/** Словарь плоских тегов библиотеки (в MVP теги не используются). */
export function sourceTagsQueryOptions() {
  return queryOptions<SourceTag[]>({
    queryKey: sourceKeys.tags(),
    queryFn: () =>
      isApiEnabled() ? Promise.resolve([]) : respond(MOCK_SOURCE_TAGS),
  });
}
