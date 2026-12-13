import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { myAgentsQueryOptions } from "@/entities/agent";
import { folderTreeQueryOptions } from "@/entities/folder";
import { homeQueries } from "@/entities/home";
import { modelCatalogQueryOptions } from "@/entities/model";
import {
  sourceLibraryQueryOptions,
  sourcesQueryOptions,
} from "@/entities/source";
import { makeQueryClient } from "@/shared/api/query-client";
import { HomeView } from "@/views/home";

/** Снимок главной страницы загружается на сервере и кэшируется для пререндера. */
async function prefetchHome(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(homeQueries.feed()),
    queryClient.prefetchQuery(folderTreeQueryOptions()),
    queryClient.prefetchQuery(myAgentsQueryOptions()),
    queryClient.prefetchQuery(sourceLibraryQueryOptions()),
    queryClient.prefetchQuery(sourcesQueryOptions()),
    queryClient.prefetchQuery(modelCatalogQueryOptions()),
  ]);
  return dehydrate(queryClient);
}

/** Экран «Главная». */
export default async function HomePage() {
  return (
    <HydrationBoundary state={await prefetchHome()}>
      <Suspense>
        <HomeView />
      </Suspense>
    </HydrationBoundary>
  );
}
