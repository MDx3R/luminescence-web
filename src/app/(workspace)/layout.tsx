import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";

import { agentQueries } from "@/features/agents/queries";
import { folderQueries } from "@/features/folders/api";
import { presetQueries } from "@/features/presets/api";
import { profileQueries } from "@/features/profile/api";
import { sourceQueries } from "@/features/sources/api";
import { WorkspaceShell } from "@/features/workspace/components/workspace-shell";
import { makeQueryClient } from "@/lib/query-client";

/**
 * Списки боковой панели загружаются на сервере и уходят в браузер готовыми.
 * Кэш нужен пререндеру: при загрузке запросы ставят метку времени.
 */
async function prefetchSidebar(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(folderQueries.tree()),
    queryClient.prefetchQuery(agentQueries.list()),
    queryClient.prefetchQuery(presetQueries.list()),
    queryClient.prefetchQuery(sourceQueries.list()),
    queryClient.prefetchQuery(sourceQueries.scopes()),
    queryClient.prefetchQuery(sourceQueries.tags()),
    queryClient.prefetchQuery(profileQueries.account()),
  ]);
  return dehydrate(queryClient);
}

export default async function WorkspaceLayout({ children }: LayoutProps<"/">) {
  return (
    <HydrationBoundary state={await prefetchSidebar()}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </HydrationBoundary>
  );
}
