import { isUuid } from "@/shared/api/config";
import { apiRequest, apiStream } from "@/shared/api/http-client";
import { readApiSseStream, type ApiSseEvent } from "@/shared/api/sse";

const DEFAULT_SYSTEM_AGENT_ID = "00000000-0000-4000-8000-000000000101";

export interface ApiChatIdResponse {
  chat_id: string;
}

export interface ApiSendMessageResponse {
  user_message_id: string;
  assistant_message_id: string;
}

export interface CreateChatRemotePayload {
  agent_id?: string | null;
  title: string;
  model_override?: string | null;
  source_ids?: string[];
  all_library?: boolean;
  pinned?: boolean;
}

export interface UpdateChatRemotePayload {
  title?: string;
  agent_id?: string | null;
  model_override?: string | null;
  clear_model_override?: boolean;
  source_ids?: string[];
  all_library?: boolean;
  pinned?: boolean;
}

/** `POST /api/v1/chats` — создание самостоятельного чата (вне папки). */
export function createChatRemote(
  payload: CreateChatRemotePayload
): Promise<ApiChatIdResponse> {
  return apiRequest<ApiChatIdResponse>("/api/v1/chats", {
    method: "POST",
    body: {
      ...payload,
      agent_id: isUuid(payload.agent_id)
        ? payload.agent_id
        : DEFAULT_SYSTEM_AGENT_ID,
    },
  });
}

/** `PATCH /api/v1/chats/{chat_id}` — обновление названия, агента, модели, источников, pin. */
export function updateChatRemote(
  chatId: string,
  payload: UpdateChatRemotePayload
): Promise<void> {
  return apiRequest<void>(`/api/v1/chats/${encodeURIComponent(chatId)}`, {
    method: "PATCH",
    body: payload,
  });
}

/** `DELETE /api/v1/chats/{chat_id}` */
export function deleteChatRemote(chatId: string): Promise<void> {
  return apiRequest<void>(`/api/v1/chats/${encodeURIComponent(chatId)}`, {
    method: "DELETE",
  });
}

/** `POST /api/v1/chats/{chat_id}/restore` */
export function restoreChatRemote(chatId: string): Promise<void> {
  return apiRequest<void>(
    `/api/v1/chats/${encodeURIComponent(chatId)}/restore`,
    { method: "POST" }
  );
}

/** `POST /api/v1/chats/{chat_id}/read` или `POST /api/v1/folders/{folder_id}/chats/{chat_id}/read`. */
export function markChatReadRemote(
  chatId: string,
  folderId?: string | null
): Promise<void> {
  const path =
    folderId && isUuid(folderId)
      ? `/api/v1/folders/${encodeURIComponent(folderId)}/chats/${encodeURIComponent(chatId)}/read`
      : `/api/v1/chats/${encodeURIComponent(chatId)}/read`;
  return apiRequest<void>(path, { method: "POST" });
}

/** Шаг 1 отправки: `POST /api/v1/chats/{chat_id}/messages` -> `{ user_message_id, assistant_message_id }`. */
export function sendChatMessageRemote(
  chatId: string,
  content: string,
  attachmentIds?: readonly string[]
): Promise<ApiSendMessageResponse> {
  return apiRequest<ApiSendMessageResponse>(
    `/api/v1/chats/${encodeURIComponent(chatId)}/messages`,
    {
      method: "POST",
      body: {
        content,
        ...(attachmentIds && attachmentIds.length > 0
          ? { attachment_ids: [...attachmentIds] }
          : {}),
      },
    }
  );
}

/** Шаг 2 отправки: `POST /api/v1/chats/{chat_id}/messages/{message_id}/stream` (SSE). */
export async function streamChatMessageRemote(
  chatId: string,
  messageId: string,
  onEvent?: (event: ApiSseEvent, accumulated: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await apiStream(
    `/api/v1/chats/${encodeURIComponent(chatId)}/messages/${encodeURIComponent(messageId)}/stream`,
    {
      method: "POST",
      signal,
    }
  );
  return readApiSseStream(response, onEvent);
}

/** Перегенерация ответа ассистента: `POST /api/v1/chats/{chat_id}/messages/{message_id}/regenerate` (SSE). */
export async function regenerateChatMessageRemote(
  chatId: string,
  messageId: string,
  onEvent?: (event: ApiSseEvent, accumulated: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await apiStream(
    `/api/v1/chats/${encodeURIComponent(chatId)}/messages/${encodeURIComponent(messageId)}/regenerate`,
    {
      method: "POST",
      signal,
    }
  );
  return readApiSseStream(response, onEvent);
}

/** `POST /api/v1/chats/{chat_id}/messages/{message_id}/cancel` — реальная серверная остановка генерации. */
export function cancelChatMessageRemote(
  chatId: string,
  messageId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/chats/${encodeURIComponent(chatId)}/messages/${encodeURIComponent(messageId)}/cancel`,
    { method: "POST" }
  );
}
