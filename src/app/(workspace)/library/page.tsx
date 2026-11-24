import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { agentQueries } from "@/features/agents/queries";
import { folderQueries } from "@/features/folders/api";
import { AgentLibraryScreen } from "@/features/library/components/agent-library-screen";
import { makeQueryClient } from "@/lib/query-client";

/** Каталог библиотеки агентов вместе с папками, куда его можно добавить. */
async function prefetchLibrary(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(agentQueries.list()),
    queryClient.prefetchQuery(folderQueries.tree()),
  ]);
  return dehydrate(queryClient);
}

/** Экран библиотеки агентов. Открывается на весь экран, без левого сайдбара. */
export default async function LibraryPage() {
  return (
    <HydrationBoundary state={await prefetchLibrary()}>
      <Suspense>
        <AgentLibraryScreen />
      </Suspense>
    </HydrationBoundary>
  );
}
