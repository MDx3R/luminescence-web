import { describe, expect, it } from "vitest";

import type { FolderTree } from "@/features/folders/model";
import {
  canSend,
  formatRecentWhen,
  greeting,
  listRecent,
  listWaiting,
} from "@/features/home/feed";
import type { HomeRun } from "@/features/home/model";
import { DEMO_NOW } from "@/lib/clock";
import { FOLDER_TREE } from "@/mocks/folders";
import { HOME_RUN_GRAPHS, HOME_RUNS } from "@/mocks/home-runs";

const NOW = "2026-10-25T14:10:00+03:00";

const tree: FolderTree = {
  folders: [
    {
      kind: "folder",
      id: "ml",
      name: "ML-курсовая",
      entries: [
        {
          kind: "chat",
          id: "wait",
          name: "План",
          startedFromGraph: true,
          status: "waiting",
          statusReason: "план оркестратора",
          lastActivityAt: "2026-10-25T12:00:00+03:00",
        },
        {
          kind: "chat",
          id: "run",
          name: "Запуск",
          startedFromGraph: true,
          status: "running",
          lastActivityAt: "2026-10-25T14:00:00+03:00",
        },
        {
          kind: "chat",
          id: "err",
          name: "Сбой",
          status: "error",
          statusReason: "не прочитан файл",
          lastActivityAt: "2026-10-25T15:00:00+03:00",
        },
        {
          kind: "document",
          id: "doc",
          name: "Глава",
          updatedAt: "2026-10-25T13:00:00+03:00",
        },
        {
          kind: "chat",
          id: "fresh",
          name: "Новый ответ",
          status: "unread",
          lastActivityAt: "2026-10-25T11:00:00+03:00",
        },
        { kind: "document", id: "undated", name: "Без даты" },
      ],
    },
  ],
  looseChats: [
    {
      kind: "chat",
      id: "loose",
      name: "Свободный",
      lastActivityAt: "2026-10-24T14:10:00+03:00",
    },
  ],
};

const graphChats: HomeRun[] = [
  {
    chatId: "run",
    graphId: "g1",
    progress: 40,
  },
  {
    chatId: "wait",
    graphId: "g1",
    progress: 10,
  },
];

const graphs = [{ id: "g1", name: "Курсовая" }];

describe("greeting", () => {
  it.each([
    ["2026-10-25T02:00:00+03:00", "Доброй ночи, Дмитрий"],
    ["2026-10-25T05:59:00+03:00", "Доброй ночи, Дмитрий"],
    ["2026-10-25T06:00:00+03:00", "Доброе утро, Дмитрий"],
    ["2026-10-25T11:59:00+03:00", "Доброе утро, Дмитрий"],
    ["2026-10-25T12:00:00+03:00", "Добрый день, Дмитрий"],
    ["2026-10-25T17:59:00+03:00", "Добрый день, Дмитрий"],
    ["2026-10-25T18:00:00+03:00", "Добрый вечер, Дмитрий"],
    ["2026-10-25T23:30:00+03:00", "Добрый вечер, Дмитрий"],
  ])("greets %s as %s", (now, expected) => {
    expect(greeting(now, "Дмитрий")).toBe(expected);
  });
});

describe("canSend", () => {
  it("rejects an empty or blank draft", () => {
    expect(canSend("")).toBe(false);
    expect(canSend("  \n")).toBe(false);
    expect(canSend("Привет")).toBe(true);
  });
});

describe("formatRecentWhen", () => {
  it("uses сейчас, the clock, вчера, a weekday and a short date", () => {
    expect(formatRecentWhen(NOW, NOW)).toBe("сейчас");
    expect(formatRecentWhen("2026-10-25T14:09:30+03:00", NOW)).toBe("сейчас");
    expect(formatRecentWhen("2026-10-25T13:05:00+03:00", NOW)).toBe("13:05");
    expect(formatRecentWhen("2026-10-24T14:10:00+03:00", NOW)).toBe("вчера");
    expect(formatRecentWhen("2026-10-19T12:00:00+03:00", NOW)).toBe("пн");
    expect(
      formatRecentWhen("2026-10-29T12:00:00+03:00", "2026-11-10T12:00:00+03:00")
    ).toBe("29 окт.");
  });
});

describe("home feed", () => {
  it("lists questions and errors, newest first", () => {
    expect(listWaiting(tree, graphChats, graphs)).toEqual([
      {
        id: "err",
        title: "Сбой",
        detail: "не прочитан файл",
        cta: "Открыть",
        tone: "error",
        href: "/chats/err",
      },
      {
        id: "wait",
        title: "Курсовая · запуск",
        detail: "план оркестратора",
        cta: "Ответить",
        tone: "waiting",
        href: "/chats/wait",
      },
    ]);
  });

  it("sorts recent chats, runs and documents and skips dateless ones", () => {
    expect(
      listRecent(tree, graphChats, graphs, NOW).map((item) => item.id)
    ).toEqual(["run", "doc", "fresh", "loose"]);
    expect(
      listRecent(tree, graphChats, graphs, NOW, 2).map((item) => item.id)
    ).toEqual(["run", "doc"]);
  });

  it("marks a running graph with its progress and a loose chat without a folder", () => {
    const recent = listRecent(tree, graphChats, graphs, NOW);
    expect(recent[0]).toMatchObject({
      kind: "run",
      folderName: "ML-курсовая",
      when: "14:00",
      mark: "running",
      markTip: "Работает · 40%",
      href: "/chats/run",
    });
    expect(recent[1]).toMatchObject({
      kind: "document",
      title: "Глава.md",
      href: "/documents/doc",
    });
    expect(recent[2]).toMatchObject({ mark: "unread", markTip: "Новый ответ" });
    expect(recent[3]).toMatchObject({
      kind: "chat",
      folderName: "Без папки",
      when: "вчера",
      mark: null,
    });
  });

  it("keeps waiting and errors out of the recent list", () => {
    const recent = listRecent(tree, graphChats, graphs, NOW, 10);
    expect(recent.map((item) => item.id)).not.toContain("wait");
    expect(recent.map((item) => item.id)).not.toContain("err");
    expect(recent.map((item) => item.id)).not.toContain("undated");
  });

  it("builds the demo home from the mocks", () => {
    expect(
      listWaiting(FOLDER_TREE, HOME_RUNS, HOME_RUN_GRAPHS).map((item) => ({
        id: item.id,
        title: item.title,
        detail: item.detail,
        cta: item.cta,
      }))
    ).toEqual([
      {
        id: "coursework-plan-wait",
        title: "Курсовая работа (стандарт) · запуск",
        detail: "Аналитик ждёт подтверждения плана обзора",
        cta: "Ответить",
      },
      {
        id: "gost-check",
        title: "Проверка оформления по ГОСТ",
        detail: "Не удалось прочитать scan_2019_vak.pdf",
        cta: "Открыть",
      },
      {
        id: "rag-lit-review",
        title: "Литобзор по RAG в вузах",
        detail: "Ждёт вас",
        cta: "Ответить",
      },
    ]);
    expect(
      listRecent(FOLDER_TREE, HOME_RUNS, HOME_RUN_GRAPHS, DEMO_NOW).map(
        (item) => ({
          id: item.id,
          title: item.title,
          when: item.when,
          mark: item.mark,
          markTip: item.markTip,
        })
      )
    ).toEqual([
      {
        id: "coursework-standard-live",
        title: "Курсовая работа (стандарт)",
        when: "сейчас",
        mark: "running",
        markTip: "Работает · шаг 3 из 5",
      },
      {
        id: "chapter-1",
        title: "Глава 1. Обзор литературы.md",
        when: "14:06",
        mark: null,
        markTip: null,
      },
      {
        id: "article-intro",
        title: "Введение.md",
        when: "14:05",
        mark: null,
        markTip: null,
      },
      {
        id: "chapter-plan",
        title: "План глав",
        when: "13:30",
        mark: "unread",
        markTip: "Новый ответ",
      },
    ]);
  });
});
