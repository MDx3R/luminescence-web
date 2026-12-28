import { isUuid } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";

const DEFAULT_SYSTEM_AGENT_ID = "00000000-0000-4000-8000-000000000101";

export interface ApiFolderIdResponse {
  folder_id: string;
}

export interface ApiFolderChatIdResponse {
  chat_id: string;
}

export interface CreateFolderRemotePayload {
  name: string;
  description?: string | null;
  tone?: string | null;
}

export interface UpdateFolderRemotePayload {
  name?: string;
  description?: string | null;
  tone?: string | null;
  pinned?: boolean;
  autocomplete_enabled?: boolean;
  agent_id?: string | null;
}

export interface CreateFolderChatRemotePayload {
  agent_id?: string | null;
  title: string;
  model_override?: string | null;
  source_ids?: string[];
  all_library?: boolean;
  pinned?: boolean;
}

export interface UpdateFolderChatRemotePayload {
  title?: string;
  agent_id?: string | null;
  model_override?: string | null;
  clear_model_override?: boolean;
  source_ids?: string[];
  all_library?: boolean;
  pinned?: boolean;
}

/** `POST /api/v1/folders` */
export function createFolderRemote(
  payload: CreateFolderRemotePayload
): Promise<ApiFolderIdResponse> {
  return apiRequest<ApiFolderIdResponse>("/api/v1/folders", {
    method: "POST",
    body: payload,
  });
}

/** `PATCH /api/v1/folders/{folder_id}` */
export function updateFolderRemote(
  folderId: string,
  payload: UpdateFolderRemotePayload
): Promise<void> {
  return apiRequest<void>(`/api/v1/folders/${encodeURIComponent(folderId)}`, {
    method: "PATCH",
    body: payload,
  });
}

/** `DELETE /api/v1/folders/{folder_id}` */
export function deleteFolderRemote(folderId: string): Promise<void> {
  return apiRequest<void>(`/api/v1/folders/${encodeURIComponent(folderId)}`, {
    method: "DELETE",
  });
}

/** `POST /api/v1/folders/{folder_id}/restore` */
export function restoreFolderRemote(folderId: string): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/restore`,
    { method: "POST" }
  );
}

/** `POST /api/v1/folders/{folder_id}/sources` (`{ source_ids: UUID[] }`) */
export function addSourceToFolderRemote(
  folderId: string,
  sourceId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/sources`,
    {
      method: "POST",
      body: { source_ids: [sourceId] },
    }
  );
}

/** `DELETE /api/v1/folders/{folder_id}/sources` (`{ source_ids: UUID[] }`) */
export function removeSourceFromFolderRemote(
  folderId: string,
  sourceId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/sources`,
    {
      method: "DELETE",
      body: { source_ids: [sourceId] },
    }
  );
}

/** `POST /api/v1/folders/{folder_id}/chats` */
export function createFolderChatRemote(
  folderId: string,
  payload: CreateFolderChatRemotePayload
): Promise<ApiFolderChatIdResponse> {
  return apiRequest<ApiFolderChatIdResponse>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/chats`,
    {
      method: "POST",
      body: {
        ...payload,
        agent_id: isUuid(payload.agent_id)
          ? payload.agent_id
          : DEFAULT_SYSTEM_AGENT_ID,
      },
    }
  );
}

/** `PATCH /api/v1/folders/{folder_id}/chats/{chat_id}` */
export function updateFolderChatRemote(
  folderId: string,
  chatId: string,
  payload: UpdateFolderChatRemotePayload
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/chats/${encodeURIComponent(chatId)}`,
    {
      method: "PATCH",
      body: payload,
    }
  );
}

/** `DELETE /api/v1/folders/{folder_id}/chats/{chat_id}` */
export function deleteFolderChatRemote(
  folderId: string,
  chatId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/chats/${encodeURIComponent(chatId)}`,
    { method: "DELETE" }
  );
}

/** `POST /api/v1/folders/{folder_id}/chats/{chat_id}/restore` */
export function restoreFolderChatRemote(
  folderId: string,
  chatId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/chats/${encodeURIComponent(chatId)}/restore`,
    { method: "POST" }
  );
}
