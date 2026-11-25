import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { documentQueries } from "@/features/documents/api";
import { chatPanelQueries } from "@/features/documents/chat-panel/api";
import { ChatPanelScreen } from "@/features/documents/chat-panel/components/chat-panel-screen";
import { fetchFolderTree } from "@/features/folders/api";
import { listDocuments } from "@/features/folders/tree";
import { makeQueryClient } from "@/lib/query-client";

export async function generateStaticParams() {
  const tree = await fetchFolderTree();
  return listDocuments(tree).map((document) => ({ documentId: document.id }));
}

async function prefetchDocument(documentId: string): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(documentQueries.folderDocument(documentId)),
    queryClient.prefetchQuery(chatPanelQueries.thread("methodology-ideas")),
    queryClient.prefetchQuery(chatPanelQueries.thread("topic-choice")),
    queryClient.prefetchQuery(chatPanelQueries.sources("ml-coursework")),
  ]);
  return dehydrate(queryClient);
}

export default async function DocumentPage({
  params,
}: PageProps<"/documents/[documentId]">) {
  const { documentId } = await params;
  const document = listDocuments(await fetchFolderTree()).find(
    (candidate) => candidate.id === documentId
  );
  if (!document) notFound();

  return (
    <HydrationBoundary state={await prefetchDocument(documentId)}>
      <Suspense>
        <ChatPanelScreen documentId={documentId} />
      </Suspense>
    </HydrationBoundary>
  );
}
