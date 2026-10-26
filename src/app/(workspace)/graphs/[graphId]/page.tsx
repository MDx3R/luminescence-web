import { Suspense } from "react";

import { GraphEditor } from "@/features/graph-editor/components/graph-editor";
import { fetchGraphSummaries } from "@/features/graphs/api";

/** Демо-данные известны заранее, поэтому все графы собираются статически. */
export async function generateStaticParams() {
  const graphs = await fetchGraphSummaries();
  return graphs.map((graph) => ({ graphId: graph.id }));
}

export default function GraphPage({ params }: PageProps<"/graphs/[graphId]">) {
  return (
    <Suspense>
      {params.then(({ graphId }) => (
        <GraphEditor graphId={graphId} />
      ))}
    </Suspense>
  );
}
