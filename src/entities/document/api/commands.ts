import { apiRequest, apiStream } from "@/shared/api/http-client";
import {
  readLuminarySseStream,
  type LuminaryStreamChunk,
} from "@/shared/api/sse";

export interface StreamEditorInlinePayload {
  instruction: string;
  document_markdown: string;
}

export interface StreamEditorAutocompletePayload {
  text_before_cursor: string;
  text_after_cursor: string;
}

/** `PUT /api/v1/folders/{folder_id}/editor` — сохранение текста редактора папки. */
export function saveFolderEditorRemote(
  folderId: string,
  text: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/editor`,
    {
      method: "PUT",
      body: { text },
    }
  );
}

/**
 * `POST /api/v1/folders/{folder_id}/editor/inline/stream` — потоковое ИИ-редактирование
 * фрагмента документа (вызывается из `EditingIsland`).
 */
export async function streamFolderEditorInlineRemote(
  folderId: string,
  payload: StreamEditorInlinePayload,
  onChunk?: (chunk: LuminaryStreamChunk, accumulated: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await apiStream(
    `/api/v1/folders/${encodeURIComponent(folderId)}/editor/inline/stream`,
    {
      method: "POST",
      body: payload,
      signal,
    }
  );
  return readLuminarySseStream(response, onChunk);
}

/**
 * `POST /api/v1/folders/{folder_id}/editor/autocomplete/stream` — потоковое
 * inline-автодополнение на позиции курсора (`Tab` — принять).
 */
export async function streamFolderEditorAutocompleteRemote(
  folderId: string,
  payload: StreamEditorAutocompletePayload,
  onChunk?: (chunk: LuminaryStreamChunk, accumulated: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await apiStream(
    `/api/v1/folders/${encodeURIComponent(folderId)}/editor/autocomplete/stream`,
    {
      method: "POST",
      body: payload,
      signal,
    }
  );
  return readLuminarySseStream(response, onChunk);
}
