import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { documentQueries } from "@/features/documents/api";
import { FolderDocumentScreen } from "@/features/documents/components/folder-document-screen";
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
  await queryClient.prefetchQuery(documentQueries.folderDocument(documentId));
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
        <FolderDocumentScreen documentId={documentId} name={document.name} />
      </Suspense>
    </HydrationBoundary>
  );
}
