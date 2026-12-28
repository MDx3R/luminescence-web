import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { myAgentsQueryOptions } from "@/entities/agent";
import {
  findFolder,
  folderSettingsQueryOptions,
  folderTreeQueryOptions,
} from "@/entities/folder";
import { sourcesQueryOptions } from "@/entities/source";
import { isApiEnabled } from "@/shared/api/config";
import { makeQueryClient } from "@/shared/api/query-client";
import { FolderView } from "@/views/folder";

import FolderLoading from "./loading";

export async function generateStaticParams() {
  if (isApiEnabled()) return [{ folderId: "__placeholder__" }];
  const queryClient = makeQueryClient();
  const tree = await queryClient.fetchQuery(folderTreeQueryOptions());
  return tree.folders.map((folder) => ({ folderId: folder.id }));
}

async function prefetchFolder(
  folderId: string
): Promise<{ found: boolean; state: DehydratedState }> {
  "use cache";
  if (isApiEnabled()) {
    // В режиме Luminary Bearer-токен хранится на клиенте; данные загружаются клиентским QueryClient.
    return { found: true, state: dehydrate(makeQueryClient()) };
  }
  const queryClient = makeQueryClient();
  const tree = await queryClient.fetchQuery(folderTreeQueryOptions());
  const folder = findFolder(tree, folderId);
  if (!folder) {
    // Папка могла быть создана на клиенте в текущей сессии — не перетираем клиентский кэш.
    return { found: false, state: dehydrate(makeQueryClient()) };
  }

  await Promise.all([
    queryClient.prefetchQuery(folderSettingsQueryOptions(folderId)),
    queryClient.prefetchQuery(myAgentsQueryOptions()),
    queryClient.prefetchQuery(sourcesQueryOptions()),
  ]);

  return {
    found: true,
    state: dehydrate(queryClient),
  };
}

async function FolderPageContent({
  params,
}: {
  params: Promise<{ folderId: string }>;
}) {
  const { folderId } = await params;
  const result = await prefetchFolder(folderId);
  if (!result.found && !folderId.startsWith("folder-")) notFound();

  return (
    <HydrationBoundary state={result.state}>
      <FolderView folderId={folderId} />
    </HydrationBoundary>
  );
}

export default function FolderPage({
  params,
}: PageProps<"/folders/[folderId]">) {
  return (
    <Suspense fallback={<FolderLoading />}>
      <FolderPageContent params={params} />
    </Suspense>
  );
}
