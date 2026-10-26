"use client";

import { useQuery } from "@tanstack/react-query";

import { graphQueries } from "@/features/graphs/api";
import type { GraphSummary } from "@/features/graphs/model";

/** Сводка графа из списка «Мои агенты»: счётчики и запуски. */
export function useGraphSummary(graphId: string): GraphSummary | undefined {
  const { data } = useQuery({
    ...graphQueries.list(),
    select: (graphs) => graphs.find((graph) => graph.id === graphId),
  });
  return data;
}
