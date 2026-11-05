import { describe, expect, it } from "vitest";

import type { ChatEntry } from "@/features/folders/model";
import {
  activeFolderId,
  chatWhen,
  DOCUMENTS_EMPTY,
  documentRows,
  FOLDER_SEARCH_EMPTY,
  groupChats,
  INITIAL_PINNED_FOLDERS,
  LOOSE_FOLDER_ID,
  previewChats,
  SEARCH_EMPTY,
  SEARCH_EMPTY_IN_FOLDER,
  searchHits,
  switcherGroups,
  toggleMember,
} from "@/features/folders/sidebar-model";
import { listFolderChats } from "@/features/folders/tree";
import { getNow } from "@/lib/clock";
import { FOLDER_TREE } from "@/mocks/folders";

const now = getNow();

function chat(id: string, at: string): ChatEntry {
  return { kind: "chat", id, name: id, lastActivityAt: at };
}

describe("chatWhen", () => {
  it("puts today's chats, yesterday, this week and the rest in separate buckets", () => {
    expect(chatWhen("2026-10-25T13:00:00+03:00", now)).toBe("today");
    expect(chatWhen("2026-10-24T16:00:00+03:00", now)).toBe("yesterday");
    expect(chatWhen("2026-10-22T14:10:00+03:00", now)).toBe("week");
    expect(chatWhen("2026-10-18T14:10:00+03:00", now)).toBe("earlier");
    expect(chatWhen(undefined, now)).toBe("earlier");
  });
});

describe("previewChats", () => {
  it("keeps a short list whole", () => {
    const folder = FOLDER_TREE.folders[0];
    expect(folder).toBeDefined();
    const preview = previewChats(listFolderChats(folder!), false);
    expect(preview.moreLabel).toBeNull();
    expect(preview.visible[0]?.id).toBe("coursework-standard-live");
    expect(
      groupChats(preview.visible, now).map((group) => group.label)
    ).toEqual(["Сегодня"]);
  });

  it("hides chats after the seventh and can show them again", () => {
    const chats = Array.from({ length: 9 }, (_, index) =>
      chat(`c${index}`, `2026-10-25T14:0${index}:00+03:00`)
    );
    expect(previewChats(chats, false).moreLabel).toBe("Ещё 2");
    expect(previewChats(chats, false).visible).toHaveLength(7);
    expect(previewChats(chats, true).moreLabel).toBe("Свернуть");
  });
});

describe("documentRows", () => {
  const entries = FOLDER_TREE.folders[0]?.entries ?? [];

  it("nests documents under an open subfolder and counts a closed one", () => {
    const open = documentRows(entries, new Set(["chapters"]), "");
    expect(
      open.find(
        (row) => row.kind === "subfolder" && row.folder.id === "chapters"
      )
    ).toMatchObject({
      open: true,
      count: 2,
    });
    expect(
      open.flatMap((row) =>
        row.kind === "document" ? [row.document.name] : []
      )
    ).toEqual([
      "Глава 1. Обзор литературы",
      "Глава 2. Методология",
      "Курсовая работа",
      "Заметки к теме",
    ]);
    const closed = documentRows(entries, new Set(), "");
    expect(
      closed.find((row) => row.kind === "subfolder" && row.folder.id === "data")
    ).toMatchObject({ open: false, count: 2 });
    expect(
      closed.some(
        (row) => row.kind === "document" && row.document.id === "survey-summary"
      )
    ).toBe(false);
  });

  it("filters documents by name and opens the branch that holds them", () => {
    const rows = documentRows(entries, new Set(), "методолог");
    expect(
      rows.map((row) =>
        row.kind === "subfolder" ? row.folder.name : row.document.name
      )
    ).toEqual(["Главы", "Глава 2. Методология"]);
  });
});

describe("switcherGroups", () => {
  const pinned = new Set<string>(INITIAL_PINNED_FOLDERS);

  it("starts with loose chats, then pinned, recent and the rest", () => {
    const groups = switcherGroups(FOLDER_TREE, pinned, "");
    expect(groups.map((group) => group.title)).toEqual([
      "",
      "Закреплённые",
      "Недавние",
      "Все папки",
    ]);
    expect(groups[0]?.items.map((item) => item.id)).toEqual([LOOSE_FOLDER_ID]);
    expect(groups[1]?.items.map((item) => item.name)).toEqual([
      "ML-курсовая",
      "ВКР",
    ]);
    expect(groups[3]?.count).toBe(String(FOLDER_TREE.folders.length));
  });

  it("searches folder names and reports the artifact empty copy", () => {
    const found = switcherGroups(FOLDER_TREE, pinned, "вкр");
    expect(found.map((group) => group.title)).toEqual(["Найдено"]);
    expect(found[0]?.items.map((item) => item.name)).toEqual(["ВКР"]);
    expect(switcherGroups(FOLDER_TREE, pinned, "нет такой папки")).toEqual([]);
    expect(FOLDER_SEARCH_EMPTY).toBe("Папок с таким названием нет");
  });
});

describe("searchHits", () => {
  it("filters chats, documents and folders by name across the tree", () => {
    const hits = searchHits(FOLDER_TREE, "обзор литературы");
    expect(
      hits.chats.flatMap((hit) => (hit.kind === "chat" ? [hit.chat.name] : []))
    ).toEqual([]);
    expect(
      hits.documents.flatMap((hit) =>
        hit.kind === "document" ? [hit.document.name] : []
      )
    ).toEqual(["Глава 1. Обзор литературы"]);
    expect(hits.folders).toEqual([]);
  });

  it("uses the artifact sentences when nothing matches", () => {
    expect(searchHits(FOLDER_TREE, "нет такого")).toEqual({
      chats: [],
      documents: [],
      folders: [],
    });
    expect(SEARCH_EMPTY_IN_FOLDER).toContain("В этой папке ничего не нашлось");
    expect(SEARCH_EMPTY).toBe("Ничего не нашлось");
    expect(DOCUMENTS_EMPTY).toBe("Пока нет документов");
  });
});

describe("activeFolderId", () => {
  it("follows the open chat or document and can stay on another folder", () => {
    expect(activeFolderId(FOLDER_TREE, "/chats/topic-choice", null)).toBe(
      "ml-coursework"
    );
    expect(activeFolderId(FOLDER_TREE, "/documents/chapter-1", null)).toBe(
      "ml-coursework"
    );
    expect(
      activeFolderId(FOLDER_TREE, "/chats/bibliography-format", null)
    ).toBe(LOOSE_FOLDER_ID);
    expect(activeFolderId(FOLDER_TREE, "/chats/topic-choice", "thesis")).toBe(
      "thesis"
    );
    expect(activeFolderId(FOLDER_TREE, "/", null)).toBe("ml-coursework");
  });
});

describe("toggleMember", () => {
  it("opens and closes a section without leaving the page", () => {
    const page = "/documents/chapter-1";
    const opened = toggleMember(new Set(), "chapters", page);
    expect(opened.pathname).toBe(page);
    expect(opened.ids.has("chapters")).toBe(true);
    const closed = toggleMember(opened.ids, "chapters", page);
    expect(closed.pathname).toBe(page);
    expect(closed.ids.has("chapters")).toBe(false);
  });
});
