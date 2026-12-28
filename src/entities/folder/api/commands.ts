import { apiRequest, type LuminaryIdResponse } from "@/shared/api/http-client";

export interface CreateLuminaryFolderPayload {
  name: string;
  description?: string | null;
  assistant_id?: string | null;
}

export interface UpdateLuminaryFolderInfoPayload {
  name: string;
  description?: string | null;
}

export interface CreateLuminaryFolderChatPayload {
  name?: string | null;
  assistant_id?: string | null;
}

/** `POST /api/v1/folders/` */
export function createFolderRemote(
  payload: CreateLuminaryFolderPayload
): Promise<LuminaryIdResponse> {
  return apiRequest<LuminaryIdResponse>("/api/v1/folders/", {
    method: "POST",
    body: payload,
  });
}

/** `PUT /api/v1/folders/{folder_id}` */
export function updateFolderInfoRemote(
  folderId: string,
  payload: UpdateLuminaryFolderInfoPayload
): Promise<void> {
  return apiRequest<void>(`/api/v1/folders/${encodeURIComponent(folderId)}`, {
    method: "PUT",
    body: payload,
  });
}

/** `DELETE /api/v1/folders/{folder_id}` */
export function deleteFolderRemote(folderId: string): Promise<void> {
  return apiRequest<void>(`/api/v1/folders/${encodeURIComponent(folderId)}`, {
    method: "DELETE",
  });
}

/** `PUT /api/v1/folders/{folder_id}/assistant` или `DELETE` при `assistantId === null`. */
export function setFolderAssistantRemote(
  folderId: string,
  assistantId: string | null
): Promise<void> {
  const path = `/api/v1/folders/${encodeURIComponent(folderId)}/assistant`;
  if (!assistantId) {
    return apiRequest<void>(path, { method: "DELETE" });
  }
  return apiRequest<void>(path, {
    method: "PUT",
    body: { assistant_id: assistantId },
  });
}

/** `POST /api/v1/folders/{folder_id}/sources` */
export function addSourceToFolderRemote(
  folderId: string,
  sourceId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/sources`,
    {
      method: "POST",
      body: { source_id: sourceId },
    }
  );
}

/** `DELETE /api/v1/folders/{folder_id}/sources/{source_id}` */
export function removeSourceFromFolderRemote(
  folderId: string,
  sourceId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/sources/${encodeURIComponent(sourceId)}`,
    { method: "DELETE" }
  );
}

/** `POST /api/v1/folders/{folder_id}/chats` */
export function createFolderChatRemote(
  folderId: string,
  payload: CreateLuminaryFolderChatPayload = {}
): Promise<LuminaryIdResponse> {
  return apiRequest<LuminaryIdResponse>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/chats`,
    {
      method: "POST",
      body: payload,
    }
  );
}

/** `DELETE /api/v1/folders/{folder_id}/chats/{chat_id}` */
export function removeChatFromFolderRemote(
  folderId: string,
  chatId: string
): Promise<void> {
  return apiRequest<void>(
    `/api/v1/folders/${encodeURIComponent(folderId)}/chats/${encodeURIComponent(chatId)}`,
    { method: "DELETE" }
  );
}
