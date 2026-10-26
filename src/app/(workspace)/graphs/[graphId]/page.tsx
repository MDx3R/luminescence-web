import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { GraphEditor } from "@/features/graph-editor/components/graph-editor";
import { fetchGraphSummaries, graphQueries } from "@/features/graphs/api";
import { makeQueryClient } from "@/lib/query-client";

/** Демо-данные известны заранее, поэтому все графы собираются статически. */
export async function generateStaticParams() {
  const graphs = await fetchGraphSummaries();
  return graphs.map((graph) => ({ graphId: graph.id }));
}

/** Граф загружается на сервере; null, если такого графа нет. */
async function prefetchGraph(graphId: string): Promise<DehydratedState | null> {
  "use cache";
  const queryClient = makeQueryClient();
  const graph = await queryClient.fetchQuery(graphQueries.detail(graphId));
  return graph ? dehydrate(queryClient) : null;
}

export default async function GraphPage({
  params,
}: PageProps<"/graphs/[graphId]">) {
  const { graphId } = await params;
  // Проверка до начала стриминга, чтобы неизвестный граф получил статус 404.
  const state = await prefetchGraph(graphId);
  if (!state) notFound();

  return (
    <HydrationBoundary state={state}>
      <Suspense>
        <GraphEditor graphId={graphId} />
      </Suspense>
    </HydrationBoundary>
  );
}
