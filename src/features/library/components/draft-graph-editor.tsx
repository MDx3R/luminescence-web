"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { notFound, useSearchParams } from "next/navigation";

import { GraphEditorView } from "@/features/graph-editor/components/graph-editor";
import { libraryQueries } from "@/features/library/api";
import { parseDraftParams, toDraftGraph } from "@/features/library/create";

/** Новый агент из окна создания: копия основы или пустой холст. */
export function DraftGraphEditor() {
  const searchParams = useSearchParams();
  const request = parseDraftParams(searchParams);
  const { data: base } = useSuspenseQuery(
    libraryQueries.draftBase(
      request.base?.source ?? null,
      request.base?.id ?? null
    )
  );
  if (!base) notFound();

  // Новый черновик с теми же адресом и id — новый редактор, а не прежний.
  return (
    <GraphEditorView
      key={searchParams.toString()}
      graph={toDraftGraph(base, request)}
    />
  );
}
