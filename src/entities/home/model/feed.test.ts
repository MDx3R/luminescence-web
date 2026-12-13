import { describe, expect, it } from "vitest";

import {
  canSend,
  formatRecentWhen,
  greeting,
  selectHomeRecent,
  selectHomeWaits,
} from "@/entities/home/model/feed";
import type {
  HomeChatSnapshot,
  HomeDocumentSnapshot,
} from "@/entities/home/model/types";
import { getNow } from "@/shared/lib/clock";

describe("home feed model", () => {
  it("rejects empty or whitespace-only drafts", () => {
    expect(canSend("")).toBe(false);
    expect(canSend("   \n\t ")).toBe(false);
    expect(canSend("План обзора")).toBe(true);
  });

  it("greets according to Moscow time of day", () => {
    expect(greeting("2026-10-25T03:00:00+03:00", "Дмитрий")).toBe(
      "Доброй ночи, Дмитрий"
    );
    expect(greeting("2026-10-25T09:00:00+03:00", "Дмитрий")).toBe(
      "Доброе утро, Дмитрий"
    );
    expect(greeting("2026-10-25T14:10:00+03:00", "Дмитрий")).toBe(
      "Добрый день, Дмитрий"
    );
    expect(greeting("2026-10-25T19:00:00+03:00", "Дмитрий")).toBe(
      "Добрый вечер, Дмитрий"
    );
  });

  it("formats relative recent timestamps against app clock", () => {
    const now = getNow(); // 2026-10-25T14:10:00+03:00 (вс)
    expect(formatRecentWhen("2026-10-25T14:09:30+03:00", now)).toBe("сейчас");
    expect(formatRecentWhen("2026-10-25T11:40:00+03:00", now)).toBe("11:40");
    expect(formatRecentWhen("2026-10-24T18:00:00+03:00", now)).toBe("вчера");
    expect(formatRecentWhen("2026-10-19T12:00:00+03:00", now)).toBe("пн");
    expect(formatRecentWhen("2026-10-12T12:00:00+03:00", now)).toBe("12 окт.");
  });

  it("selects waiting and error chats sorted by most recent activity", () => {
    const chats: HomeChatSnapshot[] = [
      {
        id: "c-idle",
        title: "Обычный чат",
        folderId: "ml",
        folderName: "ML-курсовая",
        lastActivityAt: "2026-10-25T14:05:00+03:00",
        status: "idle",
      },
      {
        id: "c-err",
        title: "Проверка оформления по ГОСТ",
        folderId: "dip",
        folderName: "Диплом",
        lastActivityAt: "2026-10-25T13:00:00+03:00",
        status: "error",
        statusDetail: "Не удалось прочитать scan_2019_vak.pdf",
      },
      {
        id: "c-wait",
        title: "Идеи для методологии",
        folderId: "ml",
        folderName: "ML-курсовая",
        lastActivityAt: "2026-10-25T14:00:00+03:00",
        status: "waiting",
        waitReason: "confirm",
        statusDetail: "Аналитик ждёт подтверждения плана обзора",
      },
    ];

    expect(selectHomeWaits(chats)).toEqual([
      {
        id: "c-wait",
        title: "Идеи для методологии",
        what: "Аналитик ждёт подтверждения плана обзора",
        cta: "Ответить",
        tone: "waiting",
        reason: "confirm",
        href: "/chats/c-wait",
      },
      {
        id: "c-err",
        title: "Проверка оформления по ГОСТ",
        what: "Не удалось прочитать scan_2019_vak.pdf",
        cta: "Открыть",
        tone: "error",
        reason: "error",
        href: "/chats/c-err",
      },
    ]);
  });

  it("limits recent feed to 4 chats and documents and excludes waiting/error chats", () => {
    const now = getNow();
    const chats: HomeChatSnapshot[] = [
      {
        id: "c1",
        title: "Курсовая работа: структура и план",
        folderId: "ml",
        folderName: "ML-курсовая",
        lastActivityAt: "2026-10-25T14:09:45+03:00",
        status: "working",
        workingTip: "Работает · шаг 3 из 5",
      },
      {
        id: "c2",
        title: "Метрики качества ответов",
        folderId: "ml",
        folderName: "ML-курсовая",
        lastActivityAt: "2026-10-25T13:50:00+03:00",
        status: "new",
      },
      {
        id: "c-wait",
        title: "Ждёт ответа",
        folderId: "ml",
        folderName: "ML-курсовая",
        lastActivityAt: "2026-10-25T14:10:00+03:00",
        status: "waiting",
      },
      {
        id: "c-old",
        title: "Старый чат",
        folderId: null,
        folderName: null,
        lastActivityAt: "2026-10-24T10:00:00+03:00",
        status: "idle",
      },
    ];
    const docs: HomeDocumentSnapshot[] = [
      {
        id: "d1",
        title: "Глава 1. Обзор литературы",
        folderId: "ml",
        folderName: "ML-курсовая",
        updatedAt: "2026-10-25T13:05:00+03:00",
      },
      {
        id: "d2",
        title: "Введение.md",
        folderId: "art",
        folderName: "Статья в журнал",
        updatedAt: "2026-10-25T11:40:00+03:00",
      },
      {
        id: "d3",
        title: "Черновик",
        folderId: null,
        folderName: null,
        updatedAt: "2026-10-20T09:00:00+03:00",
      },
    ];

    const recent = selectHomeRecent(chats, docs, now);
    expect(recent).toHaveLength(4);
    expect(recent.map((item) => item.id)).toEqual(["c1", "c2", "d1", "d2"]);
    expect(recent.map((item) => item.kind)).toEqual([
      "chat",
      "chat",
      "document",
      "document",
    ]);
    expect(recent[0]?.when).toBe("сейчас");
    expect(recent[0]?.status).toBe("working");
    expect(recent[0]?.statusTip).toBe("Работает · шаг 3 из 5");
    expect(recent[2]?.title).toBe("Глава 1. Обзор литературы.md");
  });
});
