import { queryOptions } from "@tanstack/react-query";

import { toDocumentSummary } from "@/entities/document/model/comments";
import type {
  DocumentRecord,
  DocumentSummary,
} from "@/entities/document/model/types";
import { respond } from "@/shared/api/respond";

import { MOCK_DOCUMENTS } from "./mocks/documents";

export const documentKeys = {
  all: ["documents"] as const,
  lists: () => [...documentKeys.all, "list"] as const,
  byFolder: (folderId: string) =>
    [...documentKeys.lists(), { folderId }] as const,
  details: () => [...documentKeys.all, "detail"] as const,
  detail: (documentId: string) =>
    [...documentKeys.details(), documentId] as const,
};

/** Список всех документов. */
export function documentsListQueryOptions() {
  return queryOptions<DocumentSummary[]>({
    queryKey: documentKeys.lists(),
    queryFn: () => respond(MOCK_DOCUMENTS.map(toDocumentSummary)),
  });
}

/** Список документов конкретной папки. */
export function folderDocumentsQueryOptions(folderId: string) {
  return queryOptions<DocumentSummary[]>({
    queryKey: documentKeys.byFolder(folderId),
    queryFn: () =>
      respond(
        MOCK_DOCUMENTS.filter((doc) => doc.folderId === folderId).map(
          toDocumentSummary
        )
      ),
  });
}

/** Полное содержимое документа, его комментарии и ожидающие правки. */
export function documentDetailQueryOptions(documentId: string) {
  return queryOptions<DocumentRecord | null>({
    queryKey: documentKeys.detail(documentId),
    queryFn: () => {
      const found = MOCK_DOCUMENTS.find((doc) => doc.id === documentId) ?? null;
      return respond(found);
    },
  });
}
