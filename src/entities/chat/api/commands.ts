import {
  apiRequest,
  apiStream,
  type LuminaryIdResponse,
} from "@/shared/api/http-client";
import {
  readLuminarySseStream,
  type LuminaryStreamChunk,
} from "@/shared/api/sse";

export interface CreateLuminaryChatPayload {
  name?: string | null;
  assistant_id?: string | null;
}

/** `POST /api/v1/chats/` — создание самостоятельного чата (вне папки). */
export function createChatRemote(
  payload: CreateLuminaryChatPayload = {}
): Promise<LuminaryIdResponse> {
  return apiRequest<LuminaryIdResponse>("/api/v1/chats/", {
    method: "POST",
    body: payload,
  });
}

/** `PUT /api/v1/chats/{chat_id}/name` */
export function updateChatNameRemote(
  chatId: string,
  name: string
): Promise<void> {
  return apiRequest<void>(`/api/v1/chats/${encodeURIComponent(chatId)}/name`, {
    method: "PUT",
    body: { name },
  });
}

/** `PUT /api/v1/chats/{chat_id}/assistant` или `DELETE` при `assistantId === null`. */
export function setChatAssistantRemote(
  chatId: string,
  assistantId: string | null
): Promise<void> {
  const path = `/api/v1/chats/${encodeURIComponent(chatId)}/assistant`;
  if (!assistantId) {
    return apiRequest<void>(path, { method: "DELETE" });
  }
  return apiRequest<void>(path, {
    method: "PUT",
    body: { assistant_id: assistantId },
  });
}

/** `POST /api/v1/chats/{chat_id}/sources` */
export function addSourceToChatRemote(
  chatId: string,
  sourceId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/chats/${encodeURIComponent(chatId)}/sources`,
    {
      method: "POST",
      body: { source_id: sourceId },
    }
  );
}

/** `DELETE /api/v1/chats/{chat_id}/sources/{source_id}` */
export function removeSourceFromChatRemote(
  chatId: string,
  sourceId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/chats/${encodeURIComponent(chatId)}/sources/${encodeURIComponent(sourceId)}`,
    { method: "DELETE" }
  );
}

/** `DELETE /api/v1/chats/{chat_id}` */
export function deleteChatRemote(chatId: string): Promise<void> {
  return apiRequest<void>(`/api/v1/chats/${encodeURIComponent(chatId)}`, {
    method: "DELETE",
  });
}

/** Шаг 1 отправки: `POST /api/v1/chats/{chat_id}/messages` -> `{ id: messageId }`. */
export function sendChatMessageRemote(
  chatId: string,
  content: string
): Promise<LuminaryIdResponse> {
  return apiRequest<LuminaryIdResponse>(
    `/api/v1/chats/${encodeURIComponent(chatId)}/messages`,
    {
      method: "POST",
      body: { content },
    }
  );
}

/** Шаг 2 отправки: `POST /api/v1/chats/{chat_id}/messages/{message_id}/response` (SSE). */
export async function streamChatMessageResponseRemote(
  chatId: string,
  messageId: string,
  onChunk?: (chunk: LuminaryStreamChunk, accumulated: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await apiStream(
    `/api/v1/chats/${encodeURIComponent(chatId)}/messages/${encodeURIComponent(messageId)}/response`,
    {
      method: "POST",
      signal,
    }
  );
  return readLuminarySseStream(response, onChunk);
}

/** `POST /api/v1/chats/{chat_id}/messages/{message_id}/cancel` — отмена стрима генерации. */
export function cancelChatMessageRemote(
  chatId: string,
  messageId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/chats/${encodeURIComponent(chatId)}/messages/${encodeURIComponent(messageId)}/cancel`,
    { method: "POST" }
  );
}
