import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { accountQueries } from "@/entities/account";
import {
  folderAgentsQueryOptions,
  myAgentsQueryOptions,
} from "@/entities/agent";
import { chatsListQueryOptions } from "@/entities/chat";
import { documentsListQueryOptions } from "@/entities/document";
import {
  folderSettingsListQueryOptions,
  folderTreeQueryOptions,
} from "@/entities/folder";
import {
  knowledgeBasesQueryOptions,
  sourceLibraryQueryOptions,
  sourcesQueryOptions,
  sourceTagsQueryOptions,
} from "@/entities/source";
import { isApiEnabled } from "@/shared/api/config";
import { makeQueryClient } from "@/shared/api/query-client";
import { WorkspaceShell } from "@/widgets/workspace-shell";

import { WorkspaceSidebarSlot } from "./workspace-sidebar-slot";

/**
 * Списки боковой панели загружаются на сервере и уходят в браузер готовыми.
 * Кэш нужен пререндеру: при загрузке запросы ставят метку времени.
 */
async function prefetchSidebar(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  // В режиме Luminary на сервере нет Bearer-токена пользователя: не кладём пустые
  // ответы в HydrationBoundary, чтобы клиент загрузил реальные данные после гидратации.
  if (isApiEnabled()) {
    return dehydrate(queryClient);
  }
  await Promise.all([
    queryClient.prefetchQuery(folderTreeQueryOptions()),
    queryClient.prefetchQuery(folderSettingsListQueryOptions()),
    queryClient.prefetchQuery(chatsListQueryOptions()),
    queryClient.prefetchQuery(documentsListQueryOptions()),
    queryClient.prefetchQuery(sourceLibraryQueryOptions()),
    queryClient.prefetchQuery(knowledgeBasesQueryOptions()),
    queryClient.prefetchQuery(sourceTagsQueryOptions()),
    queryClient.prefetchQuery(sourcesQueryOptions()),
    queryClient.prefetchQuery(myAgentsQueryOptions()),
    queryClient.prefetchQuery(folderAgentsQueryOptions("ml-coursework")),
    queryClient.prefetchQuery(accountQueries.profile()),
  ]);
  return dehydrate(queryClient);
}

export default async function WorkspaceLayout({ children }: LayoutProps<"/">) {
  return (
    <HydrationBoundary state={await prefetchSidebar()}>
      <Suspense>
        <WorkspaceShell sidebar={<WorkspaceSidebarSlot />}>
          {children}
        </WorkspaceShell>
      </Suspense>
    </HydrationBoundary>
  );
}
