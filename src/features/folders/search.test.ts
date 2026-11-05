import { describe, expect, it } from "vitest";

import {
  filterFolderTree,
  folderIds,
  toggleFolderOpen,
} from "@/features/folders/search";
import { FOLDER_TREE } from "@/mocks/folders";

describe("filterFolderTree", () => {
  it("returns the same tree when the query is blank", () => {
    expect(filterFolderTree(FOLDER_TREE, "  ")).toBe(FOLDER_TREE);
  });

  it("filters chats by name and drops the rest of the folder", () => {
    const filtered = filterFolderTree(FOLDER_TREE, "выбор темы");
    expect(filtered.folders.map((folder) => folder.id)).toEqual([
      "ml-coursework",
    ]);
    expect(filtered.folders[0]?.entries.map((entry) => entry.id)).toEqual([
      "topic-choice",
    ]);
    expect(filtered.looseChats).toEqual([]);
  });

  it("keeps a folder and its chats when the folder name matches", () => {
    const filtered = filterFolderTree(FOLDER_TREE, "вкр");
    expect(filtered.folders.map((folder) => folder.name)).toEqual(["ВКР"]);
    expect(filtered.folders[0]?.entries.map((entry) => entry.name)).toEqual([
      "План глав",
      "Текст ВКР",
    ]);
  });

  it("keeps an empty folder so the panel can show its empty state", () => {
    const filtered = filterFolderTree(FOLDER_TREE, "диплом");
    expect(filtered.folders.map((folder) => folder.id)).toEqual(["diploma"]);
    expect(filtered.folders[0]?.entries).toEqual([]);
  });

  it("finds a loose chat by name", () => {
    const filtered = filterFolderTree(FOLDER_TREE, "список литературы");
    expect(filtered.looseChats.map((chat) => chat.id)).toEqual([
      "bibliography-format",
    ]);
  });

  it("returns no folders and no chats when nothing matches", () => {
    const filtered = filterFolderTree(FOLDER_TREE, "нет такого");
    expect(filtered.folders).toEqual([]);
    expect(filtered.looseChats).toEqual([]);
  });
});

describe("folderIds", () => {
  it("lists the folders search should open", () => {
    const filtered = filterFolderTree(FOLDER_TREE, "обзор литературы");
    expect(folderIds(filtered)).toEqual(["ml-coursework", "chapters"]);
  });
});

describe("toggleFolderOpen", () => {
  it("opens a folder without leaving the page", () => {
    const page = "/";
    const opened = toggleFolderOpen(
      new Set(["ml-coursework"]),
      "diploma",
      page
    );
    expect(opened.pathname).toBe(page);
    expect(opened.expandedIds.has("ml-coursework")).toBe(true);
    expect(opened.expandedIds.has("diploma")).toBe(true);
  });

  it("collapses a folder and stays on the open chat", () => {
    const page = "/chats/topic-choice";
    const closed = toggleFolderOpen(
      new Set(["ml-coursework"]),
      "ml-coursework",
      page
    );
    expect(closed.pathname).toBe(page);
    expect(closed.expandedIds.has("ml-coursework")).toBe(false);
  });
});
