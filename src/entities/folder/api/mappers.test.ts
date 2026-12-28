import { describe, expect, it } from "vitest";

import {
  mapApiFolderSettings,
  mapApiFolderTree,
  type ApiFolderTreeDto,
} from "./mappers";

const SAMPLE_TREE: ApiFolderTreeDto = {
  folders: [
    {
      folder_id: "folder-uuid-1",
      name: "ML-курсовая",
      description: "Материалы по RAG",
      tone: "teal",
      pinned: true,
      subfolders: [],
      documents: [
        {
          document_id: "doc-uuid-1",
          name: "Глава 1. Обзор",
          updated_at: "2026-10-25T12:00:00Z",
        },
      ],
      chats: [
        {
          chat_id: "chat-in-folder",
          name: "Метрики оценки",
          status: "working",
          updated_at: "2026-10-25T11:00:00Z",
        },
      ],
    },
  ],
  loose_chats: [
    {
      chat_id: "chat-loose",
      name: "Быстрый вопрос",
      status: null,
      updated_at: "2026-10-25T13:00:00Z",
    },
  ],
};

describe("entities/folder mappers", () => {
  it("преобразует GET /api/v1/folders/tree в FolderTree с документами, чатами и loose_chats", () => {
    const tree = mapApiFolderTree(SAMPLE_TREE);

    expect(tree.folders).toHaveLength(1);
    expect(tree.folders[0]?.id).toBe("folder-uuid-1");
    expect(tree.folders[0]?.tone).toBe("teal");
    expect(tree.folders[0]?.pinned).toBe(true);
    expect(tree.folders[0]?.entries[0]).toEqual({
      kind: "document",
      id: "doc-uuid-1",
      name: "Глава 1. Обзор",
      updatedAt: "2026-10-25T12:00:00Z",
    });
    expect(tree.folders[0]?.entries[1]).toEqual({
      kind: "chat",
      id: "chat-in-folder",
      name: "Метрики оценки",
      status: "running",
      lastActivityAt: "2026-10-25T11:00:00Z",
    });
    expect(tree.looseChats).toHaveLength(1);
    expect(tree.looseChats[0]?.id).toBe("chat-loose");
  });

  it("маппит FolderDetail в FolderSettings с autocomplete_enabled и agent_id", () => {
    const settings = mapApiFolderSettings({
      folder_id: "folder-uuid-1",
      name: "ML-курсовая",
      agent_id: "agent-uuid-1",
      source_ids: ["src-1", "src-2"],
      autocomplete_enabled: false,
    });

    expect(settings).toEqual({
      folderId: "folder-uuid-1",
      kbIds: [],
      sourceIds: ["src-1", "src-2"],
      agentId: "agent-uuid-1",
      autocompleteEnabled: false,
    });
  });
});
