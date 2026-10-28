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
  removeEntry,
  renameEntry,
  restoreEntry,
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

describe("folder tree edits", () => {
  it("removes a nested entry and restores it at the same place", () => {
    const removed = removeEntry(tree, "graph-run");
    expect(removed && listChats(removed.tree).map((chat) => chat.id)).toEqual([
      "chat-1",
      "loose",
    ]);
    expect(removed && restoreEntry(removed.tree, removed.removal)).toEqual(
      tree
    );
  });

  it("removes and restores a top folder", () => {
    const removed = removeEntry(tree, "root");
    expect(removed?.tree.folders).toEqual([]);
    expect(removed && restoreEntry(removed.tree, removed.removal)).toEqual(
      tree
    );
  });

  it("removes and restores a loose chat", () => {
    const removed = removeEntry(tree, "loose");
    expect(removed?.tree.looseChats).toEqual([]);
    expect(removed && restoreEntry(removed.tree, removed.removal)).toEqual(
      tree
    );
  });

  it("returns null for a missing entry", () => {
    expect(removeEntry(tree, "missing")).toBeNull();
  });

  it("renames an entry anywhere in the tree", () => {
    const renamed = renameEntry(tree, "doc-1", "План");
    expect(listDocuments(renamed).map((doc) => doc.name)).toEqual(["План"]);
    expect(renameEntry(tree, "loose", "Чат 2").looseChats[0]?.name).toBe(
      "Чат 2"
    );
  });
});
