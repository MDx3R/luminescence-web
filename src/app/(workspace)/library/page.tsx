import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { libraryQueries } from "@/features/library/api";
import { AgentCatalogScreen } from "@/features/library/components/agent-catalog-screen";
import { makeQueryClient } from "@/lib/query-client";

/** Каталог библиотеки агентов. Страница агента в начальном кадре закрыта. */
async function prefetchLibrary(): Promise<DehydratedState> {
  const queryClient = makeQueryClient();
  await queryClient.prefetchQuery(libraryQueries.agents());
  return dehydrate(queryClient);
}

/** Экран библиотеки агентов. Открывается на весь экран, без левого сайдбара. */
export default async function LibraryPage() {
  return (
    <HydrationBoundary state={await prefetchLibrary()}>
      <Suspense>
        <AgentCatalogScreen />
      </Suspense>
    </HydrationBoundary>
  );
}
