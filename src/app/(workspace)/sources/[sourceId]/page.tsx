import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { documentQueries } from "@/features/documents/api";
import { SourceScreen } from "@/features/documents/components/source-screen";
import { fetchSources } from "@/features/sources/api";
import { makeQueryClient } from "@/lib/query-client";

export async function generateStaticParams() {
  const sources = await fetchSources();
  return sources.map((source) => ({ sourceId: source.id }));
}

async function prefetchSource(sourceId: string): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await queryClient.prefetchQuery(documentQueries.sourceText(sourceId));
  return dehydrate(queryClient);
}

export default async function SourcePage({
  params,
}: PageProps<"/sources/[sourceId]">) {
  const { sourceId } = await params;
  const source = (await fetchSources()).find(
    (candidate) => candidate.id === sourceId
  );
  if (!source) notFound();

  return (
    <HydrationBoundary state={await prefetchSource(sourceId)}>
      <Suspense>
        <SourceScreen sourceId={sourceId} />
      </Suspense>
    </HydrationBoundary>
  );
}
