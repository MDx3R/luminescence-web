import type {
  ChatEntry,
  DocumentEntry,
  FolderChatStatus,
  FolderEntry,
  FolderNode,
  FolderSettings,
  FolderTone,
  FolderTree,
} from "@/entities/folder/model/types";

export interface ApiFolderTreeDocumentDto {
  document_id: string;
  name: string;
  updated_at: string;
}

export interface ApiFolderTreeChatDto {
  chat_id: string;
  name: string;
  status?: string | null;
  updated_at: string;
}

export interface ApiFolderTreeNodeDto {
  folder_id: string;
  name: string;
  description?: string | null;
  tone?: string | null;
  pinned?: boolean;
  subfolders?: ApiFolderTreeNodeDto[];
  documents?: ApiFolderTreeDocumentDto[];
  chats?: ApiFolderTreeChatDto[];
}

/** Ответ `GET /api/v1/folders/tree` (без N+1). */
export interface ApiFolderTreeDto {
  folders: ApiFolderTreeNodeDto[];
  loose_chats: ApiFolderTreeChatDto[];
}

/** Ответ `GET /api/v1/folders/{folder_id}` (и расширенного `GET /api/v1/folders`). */
export interface ApiFolderDetailDto {
  folder_id: string;
  name: string;
  description?: string | null;
  tone?: string | null;
  pinned?: boolean;
  autocomplete_enabled?: boolean;
  agent_id?: string | null;
  agent_ids?: string[];
  source_ids?: string[];
  document_ids?: string[];
  chat_ids?: string[];
  created_at?: string;
  updated_at?: string;
}

const FOLDER_TONES: readonly FolderTone[] = [
  "accent",
  "teal",
  "amber",
  "rose",
  "info",
  "slate",
];

function pickStableFolderTone(id: string): FolderTone {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return FOLDER_TONES[hash % FOLDER_TONES.length] ?? "accent";
}

function normalizeFolderTone(
  raw: string | null | undefined,
  fallbackId: string
): FolderTone {
  if (raw && FOLDER_TONES.includes(raw as FolderTone)) {
    // Проверено принадлежностью к массиву FOLDER_TONES.
    return raw as FolderTone;
  }
  return pickStableFolderTone(fallbackId);
}

function normalizeChatStatus(
  raw: string | null | undefined
): FolderChatStatus | undefined {
  if (raw === "running" || raw === "working") return "running";
  if (raw === "waiting") return "waiting";
  if (raw === "error") return "error";
  if (raw === "unread" || raw === "new") return "unread";
  return undefined;
}

function mapChatEntry(dto: ApiFolderTreeChatDto): ChatEntry {
  return {
    kind: "chat",
    id: dto.chat_id,
    name: dto.name,
    status: normalizeChatStatus(dto.status),
    lastActivityAt: dto.updated_at,
  };
}

function mapDocumentEntry(dto: ApiFolderTreeDocumentDto): DocumentEntry {
  return {
    kind: "document",
    id: dto.document_id,
    name: dto.name,
    updatedAt: dto.updated_at,
  };
}

/** Преобразует узел `GET /api/v1/folders/tree` в рекурсивный `FolderNode`. */
export function mapApiFolderTreeNode(dto: ApiFolderTreeNodeDto): FolderNode {
  const entries: FolderEntry[] = [
    ...(dto.subfolders ?? []).map(mapApiFolderTreeNode),
    ...(dto.documents ?? []).map(mapDocumentEntry),
    ...(dto.chats ?? []).map(mapChatEntry),
  ];

  return {
    kind: "folder",
    id: dto.folder_id,
    name: dto.name,
    initials: dto.name.trim().slice(0, 1).toUpperCase() || "П",
    tone: normalizeFolderTone(dto.tone, dto.folder_id),
    pinned: Boolean(dto.pinned),
    entries,
  };
}

/** Преобразует ответ `GET /api/v1/folders/tree` в `FolderTree`. */
export function mapApiFolderTree(dto: ApiFolderTreeDto): FolderTree {
  return {
    folders: (dto.folders ?? []).map(mapApiFolderTreeNode),
    looseChats: (dto.loose_chats ?? []).map(mapChatEntry),
  };
}

/** Преобразует ответ `GET /api/v1/folders/{folder_id}` в `FolderSettings`. */
export function mapApiFolderSettings(dto: ApiFolderDetailDto): FolderSettings {
  return {
    folderId: dto.folder_id,
    kbIds: [],
    sourceIds: [...(dto.source_ids ?? [])],
    agentId: dto.agent_id ?? "",
    autocompleteEnabled: dto.autocomplete_enabled ?? true,
  };
}
