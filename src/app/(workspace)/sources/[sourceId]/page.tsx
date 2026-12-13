import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  sourceLibraryQueryOptions,
  sourceQueryOptions,
  sourcesQueryOptions,
} from "@/entities/source";
import { makeQueryClient } from "@/shared/api/query-client";
import { SourceView } from "@/views/source";

export async function generateStaticParams() {
  const queryClient = makeQueryClient();
  const sources = await queryClient.fetchQuery(sourcesQueryOptions());
  return sources.map((source) => ({ sourceId: source.id }));
}

async function prefetchSource(
  sourceId: string
): Promise<{ found: boolean; state: DehydratedState }> {
  "use cache";
  const queryClient = makeQueryClient();
  const [source] = await Promise.all([
    queryClient.fetchQuery(sourceQueryOptions(sourceId)),
    queryClient.prefetchQuery(sourceLibraryQueryOptions()),
  ]);
  return {
    found: source !== null,
    state: dehydrate(queryClient),
  };
}

export default async function SourcePage({
  params,
}: PageProps<"/sources/[sourceId]">) {
  const { sourceId } = await params;
  const result = await prefetchSource(sourceId);
  if (!result.found) notFound();

  return (
    <HydrationBoundary state={result.state}>
      <Suspense>
        <SourceView sourceId={sourceId} />
      </Suspense>
    </HydrationBoundary>
  );
}
