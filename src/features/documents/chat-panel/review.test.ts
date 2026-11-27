import { describe, expect, it } from "vitest";

import {
  CHAPTER_CHANGES,
  INITIAL_REVIEW,
  activeChangeId,
  changeFaces,
  chapterCardWait,
  decideAllFiles,
  decideChange,
  decideChapter,
  filesWaitLabel,
  notesCardWait,
  reviewMode,
  reviewPosition,
  stepChange,
  toggleClean,
  waitingFiles,
} from "@/features/documents/chat-panel/review";

describe("кадр правок главы", () => {
  it("начинает с четырёх правок и первой обведённой", () => {
    expect(activeChangeId(INITIAL_REVIEW)).toBe("1");
    expect(reviewPosition(INITIAL_REVIEW)).toBe("1 из 4");
    expect(reviewMode(INITIAL_REVIEW)).toBe("pending");
    expect(filesWaitLabel(INITIAL_REVIEW)).toBe("2 файла");
    expect(waitingFiles(INITIAL_REVIEW).map((file) => file.meta)).toEqual([
      "4 правки",
      "1 правка",
    ]);
    expect(chapterCardWait(INITIAL_REVIEW)).toBe("4 правки");
    expect(notesCardWait(INITIAL_REVIEW)).toBe("1 правка");
  });

  it("принятая правка уходит, курсор встаёт на следующую", () => {
    const step = decideChange(INITIAL_REVIEW, "1", "ok");
    expect(step?.toast).toBe("Правка принята");
    expect(step?.board.currentId).toBe("2");
    expect(reviewPosition(step?.board ?? INITIAL_REVIEW)).toBe("1 из 3");
    const face = changeFaces(step?.board ?? INITIAL_REVIEW).find(
      (item) => item.id === "1"
    );
    expect(face).toMatchObject({
      pending: false,
      final: "уверенно пишут связный текст",
    });
  });

  it("последняя правка главы сообщает, сколько принято", () => {
    let board = INITIAL_REVIEW;
    for (const change of CHAPTER_CHANGES.slice(0, 3)) {
      board = decideChange(board, change.id, "no")?.board ?? board;
    }
    const last = decideChange(board, "4", "ok");
    expect(last?.toast).toBe("Правки проверены · принято 1 из 4");
    expect(reviewMode(last?.board ?? board)).toBe("next");
    expect(filesWaitLabel(last?.board ?? board)).toBe("1 файл");
    expect(chapterCardWait(last?.board ?? board)).toBeNull();
  });

  it("стрелки ходят по кругу только по нерешённым", () => {
    const accepted = decideChange(INITIAL_REVIEW, "1", "ok")?.board;
    expect(accepted).toBeDefined();
    if (!accepted) return;
    expect(stepChange(accepted, -1).currentId).toBe("4");
    expect(stepChange(accepted, 1).currentId).toBe("3");
  });

  it("глаз только переключает пометки и не решает правки", () => {
    const clean = toggleClean(INITIAL_REVIEW);
    expect(clean.clean).toBe(true);
    expect(pendingChangeIdsSafe(clean)).toBe(4);
    expect(toggleClean(clean).clean).toBe(false);
  });

  it("«Принять все» на островке закрывает только главу", () => {
    const step = decideChapter(INITIAL_REVIEW, "ok");
    expect(step?.toast).toBe("Принято 4 правки");
    expect(reviewMode(step?.board ?? INITIAL_REVIEW)).toBe("next");
    expect(notesCardWait(step?.board ?? INITIAL_REVIEW)).toBe("1 правка");
  });

  it("«Принять все» над полем закрывает оба файла", () => {
    const step = decideAllFiles(INITIAL_REVIEW, "no");
    expect(step?.toast).toBe("Отклонено 5 правок в 2 файлах");
    expect(reviewMode(step?.board ?? INITIAL_REVIEW)).toBe("folder");
    expect(waitingFiles(step?.board ?? INITIAL_REVIEW)).toEqual([]);
  });

  it("отклонённая четвёртая правка оставляет «ссылка на страницу»", () => {
    const step = decideChange(INITIAL_REVIEW, "4", "no");
    const face = changeFaces(step?.board ?? INITIAL_REVIEW).find(
      (item) => item.id === "4"
    );
    expect(face?.final).toBe("ссылка на страницу");
  });
});

function pendingChangeIdsSafe(board: typeof INITIAL_REVIEW): number {
  return changeFaces(board).filter((face) => face.pending).length;
}
