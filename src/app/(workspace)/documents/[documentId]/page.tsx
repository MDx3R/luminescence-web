import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  documentDetailQueryOptions,
  documentsListQueryOptions,
} from "@/entities/document";
import { makeQueryClient } from "@/shared/api/query-client";
import { DocumentView } from "@/views/document";

export async function generateStaticParams() {
  const queryClient = makeQueryClient();
  const documents = await queryClient.fetchQuery(documentsListQueryOptions());
  return documents.map((document) => ({ documentId: document.id }));
}

async function prefetchDocument(
  documentId: string
): Promise<{ found: boolean; state: DehydratedState }> {
  "use cache";
  const queryClient = makeQueryClient();
  const [document] = await Promise.all([
    queryClient.fetchQuery(documentDetailQueryOptions(documentId)),
    queryClient.prefetchQuery(documentsListQueryOptions()),
    documentId === "chapter-1"
      ? queryClient.prefetchQuery(documentDetailQueryOptions("notes"))
      : documentId === "notes"
        ? queryClient.prefetchQuery(documentDetailQueryOptions("chapter-1"))
        : Promise.resolve(),
  ]);
  return {
    found: document !== null,
    state: dehydrate(queryClient),
  };
}

export default async function DocumentPage({
  params,
}: PageProps<"/documents/[documentId]">) {
  const { documentId } = await params;
  const result = await prefetchDocument(documentId);
  if (!result.found) notFound();

  return (
    <HydrationBoundary state={result.state}>
      <Suspense>
        <DocumentView documentId={documentId} />
      </Suspense>
    </HydrationBoundary>
  );
}
