import { describe, expect, it } from "vitest";

import type { FolderTree } from "@/features/folders/model";
import {
  findLatestChat,
  findTopFolder,
  listChats,
  listAncestors,
  listDocuments,
  listRecentChats,
  locateEntry,
} from "@/features/folders/tree";

const tree: FolderTree = {
  folders: [
    {
      kind: "folder",
      id: "root",
      name: "Папка",
      entries: [
        {
          kind: "chat",
          id: "chat-1",
          name: "Чат",
          lastActivityAt: "2026-10-20T10:00:00+03:00",
        },
        {
          kind: "chat",
          id: "graph-run",
          name: "Запуск графа",
          startedFromGraph: true,
          lastActivityAt: "2026-10-25T10:00:00+03:00",
        },
        {
          kind: "folder",
          id: "nested",
          name: "Вложенная",
          entries: [{ kind: "document", id: "doc-1", name: "Документ" }],
        },
      ],
    },
  ],
  looseChats: [
    {
      kind: "chat",
      id: "loose",
      name: "Без папки",
      lastActivityAt: "2026-10-24T10:00:00+03:00",
    },
  ],
};

describe("folder tree", () => {
  it("lists chats from folders and loose chats", () => {
    expect(listChats(tree).map((chat) => chat.id)).toEqual([
      "chat-1",
      "graph-run",
      "loose",
    ]);
  });

  it("lists documents from nested folders", () => {
    expect(listDocuments(tree).map((doc) => doc.id)).toEqual(["doc-1"]);
  });

  it("finds the top folder of a nested entry", () => {
    expect(findTopFolder(tree, "doc-1")?.id).toBe("root");
    expect(findTopFolder(tree, "loose")).toBeUndefined();
  });

  it("lists folders from the top down to an entry", () => {
    expect(listAncestors(tree, "doc-1").map((folder) => folder.id)).toEqual([
      "root",
      "nested",
    ]);
    expect(listAncestors(tree, "loose")).toEqual([]);
  });

  it("locates an entry with its path inside the top folder", () => {
    expect(locateEntry(tree, "doc-1")).toEqual({
      folder: tree.folders[0],
      path: ["Вложенная"],
    });
    expect(locateEntry(tree, "chat-1")?.path).toEqual([]);
    expect(locateEntry(tree, "loose")).toBeUndefined();
  });

  it("finds the latest chat that is not a graph run", () => {
    const [folder] = tree.folders;
    expect(folder && findLatestChat(folder)?.id).toBe("chat-1");
  });

  it("lists recent chats without graph runs, newest first", () => {
    expect(listRecentChats(tree, 5).map((chat) => chat.id)).toEqual([
      "loose",
      "chat-1",
    ]);
    expect(listRecentChats(tree, 1)).toHaveLength(1);
  });
});
