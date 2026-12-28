import { apiRequest, apiStream } from "@/shared/api/http-client";
import { readApiSseStream, type ApiSseEvent } from "@/shared/api/sse";

export interface ApiDocumentIdResponse {
  document_id: string;
}

export interface CreateDocumentRemotePayload {
  title: string;
  path: string;
  markdown?: string;
}

export interface UpdateDocumentRemotePayload {
  title?: string;
  path?: string;
  markdown?: string;
}

export interface StreamDocumentInlinePayload {
  instruction: string;
  document_markdown: string;
  selection?: string;
}

export interface StreamDocumentAutocompletePayload {
  text_before_cursor: string;
  text_after_cursor: string;
}

/** `POST /api/v1/folders/{folder_id}/documents` */
export function createDocumentRemote(
  folderId: string,
  payload: CreateDocumentRemotePayload
): Promise<ApiDocumentIdResponse> {
  return apiRequest<ApiDocumentIdResponse>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/documents`,
    {
      method: "POST",
      body: payload,
    }
  );
}

/** `PATCH /api/v1/folders/{folder_id}/documents/{document_id}` */
export function updateDocumentRemote(
  folderId: string,
  documentId: string,
  payload: UpdateDocumentRemotePayload
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/documents/${encodeURIComponent(documentId)}`,
    {
      method: "PATCH",
      body: payload,
    }
  );
}

/** `DELETE /api/v1/folders/{folder_id}/documents/{document_id}` */
export function deleteDocumentRemote(
  folderId: string,
  documentId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/documents/${encodeURIComponent(documentId)}`,
    { method: "DELETE" }
  );
}

/** `POST /api/v1/folders/{folder_id}/documents/{document_id}/restore` */
export function restoreDocumentRemote(
  folderId: string,
  documentId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/documents/${encodeURIComponent(documentId)}/restore`,
    { method: "POST" }
  );
}

/**
 * `POST /api/v1/folders/{folder_id}/documents/{document_id}/ai/inline/stream` —
 * потоковое ИИ-редактирование фрагмента документа (SSE: `start` / `delta` / `done` / `error`).
 */
export async function streamDocumentInlineRemote(
  folderId: string,
  documentId: string,
  payload: StreamDocumentInlinePayload,
  onEvent?: (event: ApiSseEvent, accumulated: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await apiStream(
    `/api/v1/folders/${encodeURIComponent(folderId)}/documents/${encodeURIComponent(documentId)}/ai/inline/stream`,
    {
      method: "POST",
      body: payload,
      signal,
    }
  );
  return readApiSseStream(response, onEvent);
}

/**
 * `POST /api/v1/folders/{folder_id}/documents/{document_id}/ai/autocomplete/stream` —
 * потоковое inline-автодополнение на позиции курсора (`Tab`).
 */
export async function streamDocumentAutocompleteRemote(
  folderId: string,
  documentId: string,
  payload: StreamDocumentAutocompletePayload,
  onEvent?: (event: ApiSseEvent, accumulated: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await apiStream(
    `/api/v1/folders/${encodeURIComponent(folderId)}/documents/${encodeURIComponent(documentId)}/ai/autocomplete/stream`,
    {
      method: "POST",
      body: payload,
      signal,
    }
  );
  return readApiSseStream(response, onEvent);
}
