import { queryOptions } from "@tanstack/react-query";

import { toDocumentSummary } from "@/entities/document/model/comments";
import type {
  DocumentRecord,
  DocumentSummary,
} from "@/entities/document/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { hasSessionToken } from "@/shared/api/token-storage";

import {
  mapLuminaryFolderToDocument,
  mapLuminaryFolderToDocumentSummary,
  type LuminaryFolderEditorSourceDto,
} from "./mappers";
import { MOCK_DOCUMENTS } from "./mocks/documents";

interface LuminaryFolderIdItem {
  id: string;
}

export const documentKeys = {
  all: ["documents"] as const,
  lists: () => [...documentKeys.all, "list"] as const,
  byFolder: (folderId: string) =>
    [...documentKeys.lists(), { folderId }] as const,
  details: () => [...documentKeys.all, "detail"] as const,
  detail: (documentId: string) =>
    [...documentKeys.details(), documentId] as const,
};

/** Список всех документов (в Luminary — по одному редактору на папку). */
export function documentsListQueryOptions() {
  return queryOptions<DocumentSummary[]>({
    queryKey: documentKeys.lists(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_DOCUMENTS.map(toDocumentSummary));
      }
      if (!hasSessionToken()) return [];
      const folders =
        await apiRequest<LuminaryFolderIdItem[]>("/api/v1/folders/");
      const details = await Promise.all(
        folders.map((folder) =>
          apiRequest<LuminaryFolderEditorSourceDto>(
            `/api/v1/folders/${encodeURIComponent(folder.id)}`
          )
        )
      );
      return details.map(mapLuminaryFolderToDocumentSummary);
    },
  });
}

/** Список документов конкретной папки (`GET /api/v1/folders/{folder_id}`). */
export function folderDocumentsQueryOptions(folderId: string) {
  return queryOptions<DocumentSummary[]>({
    queryKey: documentKeys.byFolder(folderId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(
          MOCK_DOCUMENTS.filter((doc) => doc.folderId === folderId).map(
            toDocumentSummary
          )
        );
      }
      if (!hasSessionToken() || !folderId) return [];
      try {
        const folder = await apiRequest<LuminaryFolderEditorSourceDto>(
          `/api/v1/folders/${encodeURIComponent(folderId)}`
        );
        return [mapLuminaryFolderToDocumentSummary(folder)];
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return [];
        }
        throw error;
      }
    },
  });
}

/** Полное содержимое документа (`GET /api/v1/folders/{documentId}` -> `editor`). */
export function documentDetailQueryOptions(documentId: string) {
  return queryOptions<DocumentRecord | null>({
    queryKey: documentKeys.detail(documentId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const found =
          MOCK_DOCUMENTS.find((doc) => doc.id === documentId) ?? null;
        return respond(found);
      }
      if (!hasSessionToken() || !documentId) return null;
      try {
        const folder = await apiRequest<LuminaryFolderEditorSourceDto>(
          `/api/v1/folders/${encodeURIComponent(documentId)}`
        );
        return mapLuminaryFolderToDocument(folder);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}
