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
  nextDocumentName,
  nextFolderChatName,
  paletteGroups,
  pickRow,
  previewChats,
  resolveCurrentRow,
  rowIsCurrent,
  SEARCH_EMPTY,
  SEARCH_EMPTY_IN_FOLDER,
  settleRowPick,
  sidebarTitle,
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
  it("shows the mock's seven chats split across the date groups", () => {
    const folder = FOLDER_TREE.folders[0];
    expect(folder).toBeDefined();
    const preview = previewChats(listFolderChats(folder!), false);
    expect(preview.visible.map((chat) => chat.name)).toEqual([
      "Применение RAG в высшем образовании",
      "Идеи для методологии",
      "Выбор темы",
      "Литобзор по RAG в вузах",
      "Нейросети в прогнозировании спроса",
      "Метрики качества ответов",
      "План эксперимента",
    ]);
    expect(preview.moreLabel).toMatch(/^Ещё /);
    expect(
      groupChats(preview.visible, now).map((group) => group.label)
    ).toEqual(["Сегодня", "Вчера", "На этой неделе", "Ранее"]);
    expect(chatWhen("2026-10-11T10:00:00+03:00", now)).toBe("earlier");
    expect(chatWhen("2026-10-10T10:00:00+03:00", now)).toBe("earlier");
  });

  it("moves a pinned chat into the pinned group", () => {
    const chats = listFolderChats(FOLDER_TREE.folders[0]!);
    const pinned = new Set(["topic-choice"]);
    const preview = previewChats(chats, false, pinned);
    expect(preview.visible[0]?.id).toBe("topic-choice");
    expect(groupChats(preview.visible, now, pinned)[0]).toMatchObject({
      label: "Закреплённые",
      chats: [expect.objectContaining({ id: "topic-choice" })],
    });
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
    expect(groups[2]?.items.map((item) => item.name)).toEqual([
      "Статья в журнал",
      "Английский B2",
    ]);
    expect(groups[3]?.count).toBe("13");
    expect(groups[3]?.items.map((item) => item.name)).toEqual([
      "Диплом бакалавра (архив)",
      "Конференция ИТНОУ",
      "Курс по статистике",
      "Методички кафедры",
      "Научный семинар",
      "Отчёт по практике",
      "Проект: чат-бот приёмной комиссии",
      "Рецензии",
      "Стажировка",
    ]);
  });

  it("searches folder names and reports the artifact empty copy", () => {
    const found = switcherGroups(FOLDER_TREE, pinned, "вкр");
    expect(found.map((group) => group.title)).toEqual(["Найдено"]);
    expect(found[0]?.items.map((item) => item.name)).toEqual(["ВКР"]);
    expect(switcherGroups(FOLDER_TREE, pinned, "нет такой папки")).toEqual([]);
    expect(FOLDER_SEARCH_EMPTY).toBe("Папок с таким названием нет");
  });
});

describe("paletteGroups", () => {
  it("opens on recent chats in the folder and the command list", () => {
    const groups = paletteGroups(FOLDER_TREE, "ml-coursework", "", true);
    expect(groups.map((group) => group.title)).toEqual([
      "Недавнее в папке",
      "Команды",
    ]);
    expect(
      groups[1]?.items.flatMap((item) =>
        item.kind === "command" ? [item.name] : []
      )
    ).toEqual([
      "Новый чат в папке",
      "Сменить папку",
      "Настройки папки",
      "Свернуть боковую панель",
      "Новая папка",
    ]);
  });

  it("names recent chats without a folder chip differently", () => {
    const groups = paletteGroups(FOLDER_TREE, "ml-coursework", "", false);
    expect(groups[0]?.title).toBe("Недавнее");
  });

  it("finds the literature review chat and the chapter inside the folder", () => {
    const groups = paletteGroups(
      FOLDER_TREE,
      "ml-coursework",
      "обзор литературы",
      true
    );
    expect(groups.map((group) => group.title)).toEqual(["Чаты", "Документы"]);
    expect(
      groups[0]?.items.flatMap((item) =>
        item.kind === "chat" ? [item.name] : []
      )
    ).toEqual(["Обзор литературы по RAG"]);
    expect(
      groups[1]?.items.flatMap((item) =>
        item.kind === "document" ? [item.name] : []
      )
    ).toEqual(["Глава 1. Обзор литературы"]);
  });

  it("uses the artifact sentences when nothing matches", () => {
    expect(
      paletteGroups(FOLDER_TREE, "ml-coursework", "нет такого", true)
    ).toEqual([]);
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

describe("current row", () => {
  it("paints the opened chat on the first frame, including a chat a host used to claim", () => {
    expect(resolveCurrentRow("/chats/methodology-ideas", null)).toEqual({
      kind: "chat",
      id: "methodology-ideas",
    });
    expect(resolveCurrentRow("/chats/topic-choice", null)).toEqual({
      kind: "chat",
      id: "topic-choice",
    });
    expect(resolveCurrentRow("/chats/rag-higher-ed", null)).toEqual({
      kind: "chat",
      id: "rag-higher-ed",
    });
    expect(resolveCurrentRow("/documents/chapter-1", null)).toEqual({
      kind: "document",
      id: "chapter-1",
    });
    expect(resolveCurrentRow("/", null)).toBeNull();
  });

  it("paints the clicked chat and clears the agent before the address changes", () => {
    const page = "/documents/chapter-1";
    const agent = pickRow(page, "agent", "an");
    expect(rowIsCurrent(resolveCurrentRow(page, agent), "agent", "an")).toBe(
      true
    );
    const chat = pickRow(page, "chat", "methodology-ideas");
    const samePage = resolveCurrentRow(page, chat);
    expect(samePage).toEqual({ kind: "chat", id: "methodology-ideas" });
    expect(rowIsCurrent(samePage, "agent", "an")).toBe(false);
    expect(rowIsCurrent(samePage, "document", "chapter-1")).toBe(false);
    expect(resolveCurrentRow("/chats/methodology-ideas", chat)).toEqual({
      kind: "chat",
      id: "methodology-ideas",
    });
  });

  it("paints the clicked agent and the clicked document as the only row", () => {
    const page = "/chats/topic-choice";
    const agent = resolveCurrentRow(page, pickRow(page, "agent", "an"));
    expect(rowIsCurrent(agent, "agent", "an")).toBe(true);
    expect(rowIsCurrent(agent, "chat", "topic-choice")).toBe(false);
    expect(rowIsCurrent(agent, "document", "chapter-1")).toBe(false);
    const document = resolveCurrentRow(
      page,
      pickRow(page, "document", "chapter-1")
    );
    expect(document).toEqual({ kind: "document", id: "chapter-1" });
    expect(rowIsCurrent(document, "agent", "an")).toBe(false);
    expect(rowIsCurrent(document, "chat", "topic-choice")).toBe(false);
  });

  it("keeps the same row painted when the visible title changes", () => {
    const id = "methodology-ideas";
    const current = resolveCurrentRow(`/chats/${id}`, null);
    expect(sidebarTitle({ [id]: "Черновик" }, id, "Идеи для методологии")).toBe(
      "Черновик"
    );
    expect(current).toEqual({ kind: "chat", id });
    expect(rowIsCurrent(current, "chat", id)).toBe(true);
  });

  it("drops a pick from another address and paints the opened chat at once", () => {
    const pick = pickRow("/documents/chapter-1", "agent", "an");
    expect(settleRowPick("/chats/rag-higher-ed", pick)).toBeNull();
    expect(resolveCurrentRow("/chats/rag-higher-ed", pick)).toEqual({
      kind: "chat",
      id: "rag-higher-ed",
    });
  });
});

describe("nextFolderChatName", () => {
  it("names the inserted row and the ones after it", () => {
    expect(nextFolderChatName(0)).toBe("Новый чат");
    expect(nextFolderChatName(1)).toBe("Новый чат 2");
    expect(nextFolderChatName(2)).toBe("Новый чат 3");
  });
});

describe("nextDocumentName", () => {
  it("keeps the first name and numbers the next ones", () => {
    expect(nextDocumentName([])).toBe("Новый документ");
    expect(nextDocumentName(["Новый документ"])).toBe("Новый документ 2");
    expect(nextDocumentName(["Новый документ", "Новый документ 2"])).toBe(
      "Новый документ 3"
    );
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
