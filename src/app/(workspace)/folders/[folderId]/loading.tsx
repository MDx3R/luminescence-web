"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";

import { FolderView } from "@/views/folder";

export default function FolderLoading() {
  const params = useParams<{ folderId?: string }>();
  const folderId = typeof params.folderId === "string" ? params.folderId : null;
  if (!folderId) {
    return <div className="flex min-h-0 flex-1 bg-bg" />;
  }
  return (
    <Suspense fallback={<div className="flex min-h-0 flex-1 bg-bg" />}>
      <FolderView folderId={folderId} />
    </Suspense>
  );
}
