import { queryOptions } from "@tanstack/react-query";

import { toDocumentSummary } from "@/entities/document/model/comments";
import { isPendingDocumentId } from "@/entities/document/model/pending-document-store";
import type {
  DocumentRecord,
  DocumentSummary,
} from "@/entities/document/model/types";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";

import {
  mapApiDocument,
  mapApiDocumentSummary,
  type ApiDocumentDto,
} from "./mappers";
import { MOCK_DOCUMENTS } from "./mocks/documents";

interface TreeFolderNodeRef {
  folder_id: string;
  subfolders?: TreeFolderNodeRef[];
  documents?: { document_id: string; name: string; updated_at: string }[];
  chats?: { chat_id: string }[];
}

interface TreeResponseRef {
  folders: TreeFolderNodeRef[];
}

function collectDocumentsFromTree(
  nodes: readonly TreeFolderNodeRef[]
): DocumentSummary[] {
  const result: DocumentSummary[] = [];
  for (const node of nodes) {
    for (const doc of node.documents ?? []) {
      result.push({
        id: doc.document_id,
        folderId: node.folder_id,
        title: doc.name,
        path: doc.name.endsWith(".md") ? doc.name : `${doc.name}.md`,
        updatedAt: doc.updated_at,
        pendingEditsCount: 0,
        unreadCommentsCount: 0,
      });
    }
    if (node.subfolders && node.subfolders.length > 0) {
      result.push(...collectDocumentsFromTree(node.subfolders));
    }
  }
  return result;
}

function findDocumentFolderInTree(
  nodes: readonly TreeFolderNodeRef[],
  documentId: string
): { folderId: string; firstChatId?: string } | null {
  for (const node of nodes) {
    if (node.documents?.some((doc) => doc.document_id === documentId)) {
      return {
        folderId: node.folder_id,
        firstChatId: node.chats?.[0]?.chat_id,
      };
    }
    if (node.subfolders && node.subfolders.length > 0) {
      const nested = findDocumentFolderInTree(node.subfolders, documentId);
      if (nested) return nested;
    }
  }
  return null;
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

/** Список всех документов пользователя (извлекается из `GET /api/v1/folders/tree` без N+1). */
export function documentsListQueryOptions() {
  return queryOptions<DocumentSummary[]>({
    queryKey: documentKeys.lists(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(MOCK_DOCUMENTS.map(toDocumentSummary));
      }
      const tree = await apiRequest<TreeResponseRef>("/api/v1/folders/tree");
      return collectDocumentsFromTree(tree.folders ?? []);
    },
  });
}

/** Список документов конкретной папки (`GET /api/v1/folders/{folder_id}/documents`). */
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
      if (!isUuid(folderId)) return [];
      try {
        const list = await apiRequest<ApiDocumentDto[]>(
          `/api/v1/folders/${encodeURIComponent(folderId)}/documents`
        );
        return list.map(mapApiDocumentSummary);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return [];
        }
        throw error;
      }
    },
  });
}

/** Полные данные документа (`GET /api/v1/folders/{folder_id}/documents/{document_id}`). */
export function documentDetailQueryOptions(documentId: string) {
  const isPending = isPendingDocumentId(documentId);
  return queryOptions<DocumentRecord | null>({
    queryKey: documentKeys.detail(documentId),
    ...(isPending
      ? {
          staleTime: Number.POSITIVE_INFINITY,
          refetchOnWindowFocus: false,
        }
      : {}),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const found =
          MOCK_DOCUMENTS.find((doc) => doc.id === documentId) ?? null;
        return respond(found);
      }
      if (!isUuid(documentId)) return null;
      const tree = await apiRequest<TreeResponseRef>("/api/v1/folders/tree");
      const owner = findDocumentFolderInTree(tree.folders ?? [], documentId);
      if (!owner) return null;

      try {
        const dto = await apiRequest<ApiDocumentDto>(
          `/api/v1/folders/${encodeURIComponent(owner.folderId)}/documents/${encodeURIComponent(documentId)}`
        );
        return mapApiDocument(dto, owner.firstChatId);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}
