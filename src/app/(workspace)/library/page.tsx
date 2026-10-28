import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { libraryQueries } from "@/features/library/api";
import { LibraryScreen } from "@/features/library/components/library-screen";
import { makeQueryClient } from "@/lib/query-client";

/** Каталоги библиотеки; пресеты уже загружены для сайдбара. */
async function prefetchLibrary(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(libraryQueries.myGraphs()),
    queryClient.prefetchQuery(libraryQueries.catalog("templates")),
    queryClient.prefetchQuery(libraryQueries.catalog("public")),
  ]);
  return dehydrate(queryClient);
}

/** Экран S1. Открывается на весь экран, без левого сайдбара. */
export default async function LibraryPage() {
  return (
    <HydrationBoundary state={await prefetchLibrary()}>
      <Suspense>
        <LibraryScreen />
      </Suspense>
    </HydrationBoundary>
  );
}
