import { queryOptions } from "@tanstack/react-query";

import type { Graph, GraphChat, GraphSummary } from "@/features/graphs/model";
import { summarizeGraph } from "@/features/graphs/summary";
import { GRAPH_CHATS, GRAPH_RUN_STATS, GRAPHS } from "@/mocks/graphs";
import { respond } from "@/mocks/respond";

export function fetchGraphSummaries(): Promise<GraphSummary[]> {
  return respond(
    GRAPHS.map((graph) => summarizeGraph(graph, GRAPH_RUN_STATS[graph.id]))
  );
}

function fetchGraph(id: string): Promise<Graph | null> {
  return respond(GRAPHS.find((graph) => graph.id === id) ?? null);
}

function fetchGraphChats(graphId: string): Promise<GraphChat[]> {
  return respond(GRAPH_CHATS.filter((chat) => chat.graphId === graphId));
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
  chats: (graphId: string) =>
    queryOptions({
      queryKey: [...graphQueries.all(), "chats", graphId],
      queryFn: () => fetchGraphChats(graphId),
    }),
};
