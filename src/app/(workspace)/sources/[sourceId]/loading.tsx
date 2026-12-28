"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";

import { SourceView } from "@/views/source";

export default function SourceLoading() {
  const params = useParams<{ sourceId?: string }>();
  const sourceId = typeof params.sourceId === "string" ? params.sourceId : null;
  if (!sourceId) {
    return <div className="flex min-h-0 flex-1 bg-surface" />;
  }
  return (
    <Suspense fallback={<div className="flex min-h-0 flex-1 bg-surface" />}>
      <SourceView sourceId={sourceId} />
    </Suspense>
  );
}
