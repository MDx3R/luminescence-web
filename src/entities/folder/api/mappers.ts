import type {
  ChatEntry,
  DocumentEntry,
  FolderEntry,
  FolderNode,
  FolderSettings,
  FolderTone,
  FolderTree,
} from "@/entities/folder/model/types";

/** Ответ элемента списка `GET /api/v1/folders/` (`FolderSummaryResponse`). */
export interface LuminaryFolderSummaryDto {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface LuminaryFolderSourceItemDto {
  id: string;
  title: string;
  type: string;
  fetch_status: string;
  url?: string | null;
  file_id?: string | null;
  editable?: boolean | null;
}

export interface LuminaryFolderChatItemDto {
  id: string;
  name: string;
  created_at: string;
}

export interface LuminaryFolderEditorDto {
  text: string;
  updated_at: string;
}

/** Ответ `GET /api/v1/folders/{folder_id}` (`FolderResponse`). */
export interface LuminaryFolderDetailDto {
  id: string;
  name: string;
  description: string | null;
  assistant_id: string | null;
  assistant_name: string | null;
  editor: LuminaryFolderEditorDto | null;
  chats: LuminaryFolderChatItemDto[];
  sources: LuminaryFolderSourceItemDto[];
  created_at: string;
}

export interface LuminaryUserChatSummaryDto {
  id: string;
  name: string;
  created_at: string;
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

function deriveEditorDocumentName(
  editor: LuminaryFolderEditorDto | null,
  folderName: string
): string {
  if (editor?.text) {
    const firstHeading = editor.text
      .split(/\r?\n/)
      .find((line) => /^#\s+/.test(line.trim()));
    if (firstHeading) {
      return firstHeading.trim().replace(/^#\s+/, "").trim();
    }
  }
  return `${folderName}.md`;
}

/** Преобразует `FolderResponse` в `FolderSettings`. */
export function mapLuminaryFolderSettings(
  dto: LuminaryFolderDetailDto
): FolderSettings {
  return {
    folderId: dto.id,
    kbIds: [],
    sourceIds: dto.sources.map((src) => src.id),
    agentId: dto.assistant_id ?? "",
    autocompleteEnabled: true,
  };
}

/** Преобразует `FolderResponse` в узел `FolderNode` для дерева сайдбара. */
export function mapLuminaryFolderNode(
  dto: LuminaryFolderDetailDto
): FolderNode {
  const entries: FolderEntry[] = [];

  // В Luminary на каждую папку приходится один встроенный редактор (`folder.editor`),
  // который на фронтенде открывается как документ `/documents/{folderId}`.
  const editorDoc: DocumentEntry = {
    kind: "document",
    id: dto.id,
    name: deriveEditorDocumentName(dto.editor, dto.name),
    updatedAt: dto.editor?.updated_at ?? dto.created_at,
  };
  entries.push(editorDoc);

  for (const chat of dto.chats) {
    entries.push({
      kind: "chat",
      id: chat.id,
      name: chat.name,
      lastActivityAt: chat.created_at,
    });
  }

  return {
    kind: "folder",
    id: dto.id,
    name: dto.name,
    initials: dto.name.trim().slice(0, 1).toUpperCase() || "П",
    tone: pickStableFolderTone(dto.id),
    entries,
  };
}

/** Собирает `FolderTree` из списка детализированных папок и всех чатов пользователя. */
export function mapLuminaryFolderTree(
  folders: readonly LuminaryFolderDetailDto[],
  allUserChats: readonly LuminaryUserChatSummaryDto[]
): FolderTree {
  const folderChatIds = new Set<string>();
  const folderNodes = folders.map((folder) => {
    for (const chat of folder.chats) {
      folderChatIds.add(chat.id);
    }
    return mapLuminaryFolderNode(folder);
  });

  const looseChats: ChatEntry[] = allUserChats
    .filter((chat) => !folderChatIds.has(chat.id))
    .map((chat) => ({
      kind: "chat",
      id: chat.id,
      name: chat.name,
      lastActivityAt: chat.created_at,
    }));

  return {
    folders: folderNodes,
    looseChats,
  };
}
