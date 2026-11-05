import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { folderQueries } from "@/features/folders/api";
import { graphQueries } from "@/features/graphs/api";
import { homeQueries } from "@/features/home/api";
import { HomeScreen } from "@/features/home/components/home-screen";
import { presetQueries } from "@/features/presets/api";
import { makeQueryClient } from "@/lib/query-client";

/** Списки главной: папки уже есть у сайдбара, запуски — только здесь. */
async function prefetchHome(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(folderQueries.tree()),
    queryClient.prefetchQuery(graphQueries.list()),
    queryClient.prefetchQuery(presetQueries.list()),
    queryClient.prefetchQuery(homeQueries.graphChats()),
  ]);
  return dehydrate(queryClient);
}

/** Экран «Главная». */
export default async function HomePage() {
  return (
    <HydrationBoundary state={await prefetchHome()}>
      <Suspense>
        <HomeScreen />
      </Suspense>
    </HydrationBoundary>
  );
}
