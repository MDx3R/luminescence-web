import { describe, expect, it } from "vitest";

import {
  HOME_FOLDER_CHOICES,
  HOME_WAITS,
} from "@/entities/home/api/mocks/home";
import {
  HOME_FOLDER_NONE,
  createdChatNotice,
  folderChoice,
  hideWait,
  homeFrameGreeting,
  openedNotice,
  visibleHomeWaits,
} from "@/entities/home/model/frame";

describe("home frame helpers", () => {
  it("uses the evening greeting from the Home artboard frame", () => {
    expect(homeFrameGreeting("Дмитрий")).toBe("Добрый вечер, Дмитрий");
  });

  it("resolves a folder choice by id or falls back to Без папки", () => {
    expect(folderChoice("ml-coursework", HOME_FOLDER_CHOICES).name).toBe(
      "ML-курсовая"
    );
    expect(folderChoice("unknown", HOME_FOLDER_CHOICES)).toEqual(
      HOME_FOLDER_NONE
    );
  });

  it("formats toast notices for created chats and opened items", () => {
    expect(createdChatNotice("   ", "ML-курсовая")).toBeNull();
    expect(createdChatNotice("Новый запрос", "ML-курсовая")).toBe(
      "Чат создан в «ML-курсовая»"
    );
    expect(openedNotice("Введение.md")).toBe("Открыт «Введение.md»");
  });

  it("hides wait items idempotently without duplicating ids", () => {
    const hidden = hideWait([], "w1");
    expect(hidden).toEqual(["w1"]);
    expect(hideWait(hidden, "w1")).toEqual(["w1"]);
    expect(visibleHomeWaits(HOME_WAITS, hidden).map((item) => item.id)).toEqual(
      ["w2"]
    );
  });
});
