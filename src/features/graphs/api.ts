import { queryOptions } from "@tanstack/react-query";

import type { Graph, GraphSummary } from "@/features/graphs/model";
import { GRAPH_SUMMARIES, GRAPHS } from "@/mocks/graphs";
import { respond } from "@/mocks/respond";

export function fetchGraphSummaries(): Promise<GraphSummary[]> {
  return respond(GRAPH_SUMMARIES);
}

function fetchGraph(id: string): Promise<Graph | null> {
  return respond(GRAPHS.find((graph) => graph.id === id) ?? null);
}

export const graphQueries = {
  all: () => ["graphs"] as const,
  list: () =>
    queryOptions({
      queryKey: [...graphQueries.all(), "list"],
      queryFn: fetchGraphSummaries,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...graphQueries.all(), "detail", id],
      queryFn: () => fetchGraph(id),
    }),
};
