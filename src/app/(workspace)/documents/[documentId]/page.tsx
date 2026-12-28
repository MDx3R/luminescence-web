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
import { isApiEnabled } from "@/shared/api/config";
import { makeQueryClient } from "@/shared/api/query-client";
import { DocumentView } from "@/views/document";

import DocumentLoading from "./loading";

export async function generateStaticParams() {
  if (isApiEnabled()) return [{ documentId: "__placeholder__" }];
  const queryClient = makeQueryClient();
  const documents = await queryClient.fetchQuery(documentsListQueryOptions());
  return documents.map((document) => ({ documentId: document.id }));
}

async function prefetchDocument(
  documentId: string
): Promise<{ found: boolean; state: DehydratedState }> {
  "use cache";
  if (isApiEnabled()) {
    // В режиме Luminary Bearer-токен хранится на клиенте; данные загружаются клиентским QueryClient.
    return { found: true, state: dehydrate(makeQueryClient()) };
  }
  const queryClient = makeQueryClient();
  const document = await queryClient.fetchQuery(
    documentDetailQueryOptions(documentId)
  );
  if (!document) {
    // Документ мог быть создан на клиенте в текущей сессии — не перетираем клиентский кэш.
    return { found: false, state: dehydrate(makeQueryClient()) };
  }
  await Promise.all([
    queryClient.prefetchQuery(documentsListQueryOptions()),
    documentId === "chapter-1"
      ? queryClient.prefetchQuery(documentDetailQueryOptions("notes"))
      : documentId === "notes"
        ? queryClient.prefetchQuery(documentDetailQueryOptions("chapter-1"))
        : Promise.resolve(),
  ]);
  return {
    found: true,
    state: dehydrate(queryClient),
  };
}

function isClientCreatedDocumentId(documentId: string): boolean {
  return /^doc-(?:(?:folder|side|pending)-)?\d+$/.test(documentId);
}

async function DocumentPageContent({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  const { documentId } = await params;
  const result = await prefetchDocument(documentId);
  if (!result.found && !isClientCreatedDocumentId(documentId)) notFound();

  return (
    <HydrationBoundary state={result.state}>
      <DocumentView documentId={documentId} />
    </HydrationBoundary>
  );
}

export default function DocumentPage({
  params,
}: PageProps<"/documents/[documentId]">) {
  return (
    <Suspense fallback={<DocumentLoading />}>
      <DocumentPageContent params={params} />
    </Suspense>
  );
}
