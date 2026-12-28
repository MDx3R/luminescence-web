"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";

import { usePendingDocumentStore } from "@/entities/document";
import { DocumentView } from "@/views/document";

export default function DocumentLoading() {
  const params = useParams<{ documentId?: string }>();
  const latestPendingDocId = usePendingDocumentStore(
    (state) => state.latestPendingDocId
  );
  const documentId =
    (typeof params.documentId === "string" ? params.documentId : null) ??
    latestPendingDocId;

  if (!documentId) {
    return <div className="flex min-h-0 flex-1 bg-surface" />;
  }
  return (
    <Suspense fallback={<div className="flex min-h-0 flex-1 bg-surface" />}>
      <DocumentView documentId={documentId} />
    </Suspense>
  );
}
