import { describe, expect, it } from "vitest";

import {
  createdChatNotice,
  folderChoice,
  hideWait,
  homeFrameGreeting,
  openedNotice,
  visibleHomeWaits,
} from "@/features/home/frame";
import { HOME_RECENT, HOME_WAITS } from "@/features/home/model";

describe("кадр главной", () => {
  it("приветствует вечером, как час 19 в скрипте артборда", () => {
    expect(homeFrameGreeting("Дмитрий")).toBe("Добрый вечер, Дмитрий");
  });

  it("не создаёт чат из пустого поля и называет выбранную папку", () => {
    expect(createdChatNotice("", "Без папки")).toBeNull();
    expect(createdChatNotice("  \n", "Без папки")).toBeNull();
    expect(createdChatNotice("  С чего начать  ", "ML-курсовая")).toBe(
      "Чат создан в «ML-курсовая»"
    );
  });

  it("неизвестную папку оставляет «Без папки»", () => {
    expect(folderChoice("missing").name).toBe("Без папки");
    expect(folderChoice("dip").name).toBe("Диплом");
  });

  it("скрывает одну строку «Ждёт вас» и не дублирует её", () => {
    expect(visibleHomeWaits([]).map((item) => item.id)).toEqual(["w1", "w2"]);
    expect(hideWait([], "w1")).toEqual(["w1"]);
    expect(hideWait(["w1"], "w1")).toEqual(["w1"]);
    expect(visibleHomeWaits(["w1"]).map((item) => item.title)).toEqual([
      "Проверка оформления по ГОСТ",
    ]);
  });

  it("открывает строку тостом с её названием", () => {
    expect(openedNotice(HOME_WAITS[0]?.title ?? "")).toBe(
      "Открыт «Идеи для методологии»"
    );
  });

  it("показывает четыре недавних строки артборда по порядку", () => {
    expect(
      HOME_RECENT.map((item) => [item.kind, item.title, item.when])
    ).toEqual([
      ["run", "Курсовая работа (стандарт)", "сейчас"],
      ["chat", "Метрики качества ответов", "14:20"],
      ["document", "Глава 1. Обзор литературы.md", "13:05"],
      ["document", "Введение.md", "11:40"],
    ]);
    expect(HOME_RECENT[0]?.markTip).toBe("Работает · шаг 3 из 5");
    expect(HOME_RECENT[1]?.markTip).toBe("Новый ответ");
  });
});
