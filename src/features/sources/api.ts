import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import type {
  KnowledgeBase,
  KnowledgeScope,
  Source,
} from "@/features/sources/model";
import { removeFromCachedList } from "@/lib/cached-list";
import { respond } from "@/mocks/respond";
import {
  KNOWLEDGE_BASES,
  KNOWLEDGE_SCOPES,
  LIBRARY_TAGS,
  SOURCES,
} from "@/mocks/sources";

export function fetchSources(): Promise<Source[]> {
  return respond(SOURCES);
}

function fetchKnowledgeScopes(): Promise<KnowledgeScope[]> {
  return respond(KNOWLEDGE_SCOPES);
}

function fetchLibraryTags(): Promise<string[]> {
  return respond(LIBRARY_TAGS);
}

function fetchKnowledgeBases(): Promise<KnowledgeBase[]> {
  return respond(KNOWLEDGE_BASES);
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
  bases: () =>
    queryOptions({
      queryKey: [...sourceQueries.all(), "bases"],
      queryFn: fetchKnowledgeBases,
    }),
};

/**
 * Меняет теги источника, а новые теги добавляет в библиотеку. В демо
 * изменения живут в кэше запросов: список и фильтры библиотеки видят их сразу.
 */
export function useUpdateSourceTags(sourceId: string) {
  const queryClient = useQueryClient();
  return (tags: string[]) => {
    queryClient.setQueryData(sourceQueries.list().queryKey, (sources) =>
      sources?.map((source) =>
        source.id === sourceId ? { ...source, tags } : source
      )
    );
    queryClient.setQueryData(
      sourceQueries.tags().queryKey,
      (library) =>
        library && [...library, ...tags.filter((tag) => !library.includes(tag))]
    );
  };
}

export function useRenameSource() {
  const queryClient = useQueryClient();
  return useCallback(
    (sourceId: string, name: string) =>
      queryClient.setQueryData(sourceQueries.list().queryKey, (sources) =>
        sources?.map((source) =>
          source.id === sourceId ? { ...source, name } : source
        )
      ),
    [queryClient]
  );
}

/** Кладёт источник в библиотеку. Повторный id список не удваивает. */
export function useAddSource() {
  const queryClient = useQueryClient();
  return useCallback(
    (source: Source) =>
      queryClient.setQueryData(sourceQueries.list().queryKey, (sources) => {
        const list = sources ?? SOURCES;
        if (list.some((item) => item.id === source.id)) return list;
        return [...list, source];
      }),
    [queryClient]
  );
}

/** Убирает источник; возвращает функцию, которая вернёт его на место. */
export function useRemoveSource() {
  const queryClient = useQueryClient();
  return useCallback(
    (sourceId: string) =>
      removeFromCachedList(
        queryClient,
        sourceQueries.list().queryKey,
        sourceId
      ),
    [queryClient]
  );
}
