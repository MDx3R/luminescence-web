import { describe, expect, it } from "vitest";

import type { FolderTree } from "@/features/folders/model";
import { listChats, listDocuments } from "@/features/folders/tree";

const tree: FolderTree = {
  folders: [
    {
      kind: "folder",
      id: "root",
      name: "Папка",
      entries: [
        { kind: "chat", id: "chat-1", name: "Чат" },
        {
          kind: "folder",
          id: "nested",
          name: "Вложенная",
          entries: [{ kind: "document", id: "doc-1", name: "Документ" }],
        },
      ],
    },
  ],
  looseChats: [{ kind: "chat", id: "loose", name: "Без папки" }],
};

describe("folder tree", () => {
  it("lists chats from folders and loose chats", () => {
    expect(listChats(tree).map((chat) => chat.id)).toEqual(["chat-1", "loose"]);
  });

  it("lists documents from nested folders", () => {
    expect(listDocuments(tree).map((doc) => doc.id)).toEqual(["doc-1"]);
  });
});
