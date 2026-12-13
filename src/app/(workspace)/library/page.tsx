import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import {
  libraryAgentsQueryOptions,
  myAgentsQueryOptions,
} from "@/entities/agent";
import { makeQueryClient } from "@/shared/api/query-client";
import { LibraryView } from "@/views/library";

/** Каталог библиотеки агентов и коллекция пользователя. */
async function prefetchLibrary(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(libraryAgentsQueryOptions()),
    queryClient.prefetchQuery(myAgentsQueryOptions()),
  ]);
  return dehydrate(queryClient);
}

/** Экран библиотеки агентов. */
export default async function LibraryPage() {
  return (
    <HydrationBoundary state={await prefetchLibrary()}>
      <Suspense>
        <LibraryView />
      </Suspense>
    </HydrationBoundary>
  );
}
