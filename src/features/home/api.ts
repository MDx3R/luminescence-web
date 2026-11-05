import { queryOptions } from "@tanstack/react-query";

import type { GraphChat } from "@/features/graphs/model";
import { GRAPH_CHATS } from "@/mocks/graphs";
import { respond } from "@/mocks/respond";

/** Запуски графов: прогресс и имя графа для строк главной. */
export function fetchHomeGraphChats(): Promise<GraphChat[]> {
  return respond(GRAPH_CHATS);
}

export const homeQueries = {
  all: () => ["home"] as const,
  graphChats: () =>
    queryOptions({
      queryKey: [...homeQueries.all(), "graph-chats"],
      queryFn: fetchHomeGraphChats,
    }),
};
