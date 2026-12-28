import { describe, expect, it } from "vitest";

import {
  mapLuminaryFolderNode,
  mapLuminaryFolderSettings,
  mapLuminaryFolderTree,
  type LuminaryFolderDetailDto,
} from "./mappers";

const SAMPLE_FOLDER: LuminaryFolderDetailDto = {
  id: "folder-uuid-1",
  name: "ML-курсовая",
  description: "Материалы по RAG",
  assistant_id: "asst-uuid-1",
  assistant_name: "Научный руководитель",
  editor: {
    text: "# Глава 1. Обзор\n\nТекст главы.",
    updated_at: "2026-10-25T12:00:00Z",
  },
  chats: [
    {
      id: "chat-in-folder",
      name: "Метрики оценки",
      created_at: "2026-10-25T11:00:00Z",
    },
  ],
  sources: [
    {
      id: "src-1",
      title: "RAG.pdf",
      type: "file",
      fetch_status: "embedded",
    },
  ],
  created_at: "2026-10-20T10:00:00Z",
};

describe("entities/folder mappers", () => {
  it("маппит FolderResponse в FolderSettings с источниками и assistant_id", () => {
    const settings = mapLuminaryFolderSettings(SAMPLE_FOLDER);
    expect(settings).toEqual({
      folderId: "folder-uuid-1",
      kbIds: [],
      sourceIds: ["src-1"],
      agentId: "asst-uuid-1",
      autocompleteEnabled: true,
    });
  });

  it("проецирует встроенный editor папки как DocumentEntry с id === folder.id", () => {
    const node = mapLuminaryFolderNode(SAMPLE_FOLDER);
    expect(node.id).toBe("folder-uuid-1");
    expect(node.initials).toBe("M");
    expect(node.entries[0]).toEqual({
      kind: "document",
      id: "folder-uuid-1",
      name: "Глава 1. Обзор",
      updatedAt: "2026-10-25T12:00:00Z",
    });
    expect(node.entries[1]).toEqual({
      kind: "chat",
      id: "chat-in-folder",
      name: "Метрики оценки",
      lastActivityAt: "2026-10-25T11:00:00Z",
    });
  });

  it("отделяет чаты папок от чатов «Без папки» в mapLuminaryFolderTree", () => {
    const tree = mapLuminaryFolderTree(
      [SAMPLE_FOLDER],
      [
        {
          id: "chat-in-folder",
          name: "Метрики оценки",
          created_at: "2026-10-25T11:00:00Z",
        },
        {
          id: "chat-loose",
          name: "Быстрый вопрос",
          created_at: "2026-10-25T13:00:00Z",
        },
      ]
    );

    expect(tree.folders).toHaveLength(1);
    expect(tree.looseChats).toHaveLength(1);
    expect(tree.looseChats[0]?.id).toBe("chat-loose");
  });
});
