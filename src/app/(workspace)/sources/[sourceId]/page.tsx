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
import { isApiEnabled } from "@/shared/api/config";
import { makeQueryClient } from "@/shared/api/query-client";
import { SourceView } from "@/views/source";

import SourceLoading from "./loading";

export async function generateStaticParams() {
  if (isApiEnabled()) return [{ sourceId: "__placeholder__" }];
  const queryClient = makeQueryClient();
  const sources = await queryClient.fetchQuery(sourcesQueryOptions());
  return sources.map((source) => ({ sourceId: source.id }));
}

async function prefetchSource(
  sourceId: string
): Promise<{ found: boolean; state: DehydratedState }> {
  "use cache";
  if (isApiEnabled()) {
    // В режиме Luminary Bearer-токен хранится на клиенте; данные загружаются клиентским QueryClient.
    return { found: true, state: dehydrate(makeQueryClient()) };
  }
  const queryClient = makeQueryClient();
  const source = await queryClient.fetchQuery(sourceQueryOptions(sourceId));
  if (!source) {
    // Источник мог быть загружен на клиенте в текущей сессии — не перетираем клиентский кэш.
    return { found: false, state: dehydrate(makeQueryClient()) };
  }
  await queryClient.prefetchQuery(sourceLibraryQueryOptions());
  return {
    found: true,
    state: dehydrate(queryClient),
  };
}

async function SourcePageContent({
  params,
}: {
  params: Promise<{ sourceId: string }>;
}) {
  const { sourceId } = await params;
  const result = await prefetchSource(sourceId);
  if (!result.found && !sourceId.startsWith("src-upload-")) notFound();

  return (
    <HydrationBoundary state={result.state}>
      <SourceView sourceId={sourceId} />
    </HydrationBoundary>
  );
}

export default function SourcePage({
  params,
}: PageProps<"/sources/[sourceId]">) {
  return (
    <Suspense fallback={<SourceLoading />}>
      <SourcePageContent params={params} />
    </Suspense>
  );
}
