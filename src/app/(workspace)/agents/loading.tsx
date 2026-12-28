"use client";

import { Suspense } from "react";

import { AgentsView } from "@/views/agents";

export default function AgentsLoading() {
  return (
    <Suspense fallback={<div className="flex min-h-0 flex-1 bg-surface" />}>
      <AgentsView />
    </Suspense>
  );
}
