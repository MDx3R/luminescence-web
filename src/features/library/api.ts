import { queryOptions } from "@tanstack/react-query";

import type { Graph } from "@/features/graphs/model";
import type {
  CatalogSource,
  LibraryCatalog,
  LibrarySource,
} from "@/features/library/model";
import { GRAPHS } from "@/mocks/graphs";
import {
  EMPTY_GRAPH,
  LIBRARY_PUBLIC,
  LIBRARY_TEMPLATES,
} from "@/mocks/library";
import { respond } from "@/mocks/respond";

const CATALOGS: Record<CatalogSource, LibraryCatalog> = {
  templates: LIBRARY_TEMPLATES,
  public: LIBRARY_PUBLIC,
};

function fetchCatalog(source: CatalogSource): Promise<LibraryCatalog> {
  return respond(CATALOGS[source]);
}

/** Карточкам «Мои» нужны этапы графа, которых нет в сводке сайдбара. */
function fetchMyGraphs(): Promise<Graph[]> {
  return respond(GRAPHS);
}

/** Граф, с которого начнётся новый агент; без основы — пустой холст. */
function fetchDraftBase(
  source: LibrarySource | null,
  graphId: string | null
): Promise<Graph | null> {
  if (!source || !graphId) return respond(EMPTY_GRAPH);
  const graphs =
    source === "mine"
      ? GRAPHS
      : CATALOGS[source].graphs.map((item) => item.graph);
  return respond(graphs.find((graph) => graph.id === graphId) ?? null);
}

export const libraryQueries = {
  all: () => ["library"] as const,
  catalog: (source: CatalogSource) =>
    queryOptions({
      queryKey: [...libraryQueries.all(), "catalog", source],
      queryFn: () => fetchCatalog(source),
    }),
  myGraphs: () =>
    queryOptions({
      queryKey: [...libraryQueries.all(), "my-graphs"],
      queryFn: fetchMyGraphs,
    }),
  draftBase: (source: LibrarySource | null, graphId: string | null) =>
    queryOptions({
      queryKey: [...libraryQueries.all(), "draft-base", source, graphId],
      queryFn: () => fetchDraftBase(source, graphId),
    }),
};
