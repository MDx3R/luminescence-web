import { queryOptions } from "@tanstack/react-query";

import type {
  FolderDocumentText,
  SourceText,
} from "@/features/documents/model";
import { FOLDER_DOCUMENT_TEXTS, findSourceText } from "@/mocks/documents";
import { respond } from "@/mocks/respond";
import { SOURCES } from "@/mocks/sources";

export function fetchFolderDocument(
  documentId: string
): Promise<FolderDocumentText> {
  const text = FOLDER_DOCUMENT_TEXTS.find(
    (candidate) => candidate.documentId === documentId
  );
  if (!text) throw new Error(`Нет текста документа ${documentId}`);
  return respond(text);
}

export function fetchSourceText(sourceId: string): Promise<SourceText> {
  const source = SOURCES.find((candidate) => candidate.id === sourceId);
  if (!source) throw new Error(`Нет источника ${sourceId}`);
  return respond(findSourceText(source));
}

export const documentQueries = {
  all: () => ["documents"] as const,
  folderDocument: (documentId: string) =>
    queryOptions({
      queryKey: [...documentQueries.all(), "folder", documentId],
      queryFn: () => fetchFolderDocument(documentId),
    }),
  sourceText: (sourceId: string) =>
    queryOptions({
      queryKey: [...documentQueries.all(), "source", sourceId],
      queryFn: () => fetchSourceText(sourceId),
    }),
};
