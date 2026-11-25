import { describe, expect, it } from "vitest";

import {
  CHAPTER_TABLE,
  CHAT_LIST_LIMIT,
  chapterSource,
  chatWhen,
  editsLabel,
  folderSourceChip,
  groupPanelChats,
  hiddenChatCount,
  messageToSend,
  nextCreatedChatName,
  panelChatRows,
  showsAgentDiff,
  swappedChat,
  toggledCitation,
  visiblePanelChats,
} from "@/features/documents/chat-panel/model";
import { INITIAL_CITATION_KEY } from "@/features/documents/chat-panel/model";
import type { ChatEntry } from "@/features/folders/model";

const NOW = "2026-10-25T14:10:00+03:00";

function chat(
  id: string,
  name: string,
  at: string,
  status?: ChatEntry["status"]
): ChatEntry {
  return { kind: "chat", id, name, lastActivityAt: at, status };
}

const ROWS = panelChatRows(
  [
    chat(
      "methodology-ideas",
      "Идеи для методологии",
      "2026-10-25T13:00:00+03:00",
      "running"
    ),
    chat("topic-choice", "Выбор темы", "2026-10-24T16:00:00+03:00", "unread"),
    chat(
      "answer-metrics",
      "Метрики качества ответов",
      "2026-10-17T14:09:00+03:00"
    ),
    chat("experiment-plan", "План эксперимента", "2026-10-16T10:00:00+03:00"),
    chat(
      "embedding-compare",
      "Сравнение эмбеддингов",
      "2026-10-15T10:00:00+03:00"
    ),
    chat("defense-questions", "Вопросы к защите", "2026-10-14T10:00:00+03:00"),
    chat(
      "chart-formatting",
      "Оформление графиков",
      "2026-10-13T10:00:00+03:00"
    ),
    chat("dataset-choice", "Подбор датасета", "2026-10-12T10:00:00+03:00"),
    chat("extra", "Свежие работы и уборка", "2026-10-11T10:00:00+03:00"),
  ],
  NOW,
  []
);

describe("чаты панели", () => {
  it("сегодня, вчера и ранее считаются от getNow, не от часов машины", () => {
    expect(chatWhen("2026-10-25T13:00:00+03:00", NOW)).toBe("today");
    expect(chatWhen("2026-10-24T16:00:00+03:00", NOW)).toBe("yesterday");
    expect(chatWhen("2026-10-17T14:09:00+03:00", NOW)).toBe("earlier");
  });

  it("на кадр попадают восемь чатов артборда, лишние из дерева нет", () => {
    expect(ROWS.map((row) => row.name)).toEqual([
      "Идеи для методологии",
      "Выбор темы",
      "Метрики качества ответов",
      "План эксперимента",
      "Сравнение эмбеддингов",
      "Вопросы к защите",
      "Оформление графиков",
      "Подбор датасета",
    ]);
    expect(ROWS[0]?.status).toBe("running");
    expect(ROWS[1]?.status).toBe("unread");
  });

  it("свёрнутый список держит пять строк и подпись остальных", () => {
    expect(visiblePanelChats(ROWS, false)).toHaveLength(CHAT_LIST_LIMIT);
    expect(hiddenChatCount(ROWS.length, false)).toBe(3);
    expect(visiblePanelChats(ROWS, true)).toHaveLength(ROWS.length);
    expect(hiddenChatCount(ROWS.length, true)).toBe(0);
  });

  it("группы идут сегодня, вчера, ранее", () => {
    expect(
      groupPanelChats(visiblePanelChats(ROWS, false)).map(
        (group) => group.label
      )
    ).toEqual(["Сегодня", "Вчера", "Ранее"]);
  });
});

describe("сообщение и чат", () => {
  it("пустой ввод ничего не отправляет", () => {
    expect(messageToSend("  ")).toBeNull();
  });

  it("текст уходит без краевых пробелов", () => {
    expect(messageToSend("  метрики  ")).toBe("метрики");
  });

  it("первый новый чат без номера, второй с двойкой", () => {
    expect(nextCreatedChatName(0)).toBe("Новый чат");
    expect(nextCreatedChatName(1)).toBe("Новый чат 2");
  });

  it("предыдущий чат меняется местами с текущим", () => {
    expect(swappedChat("methodology-ideas", "topic-choice")).toEqual({
      current: "topic-choice",
      previous: "methodology-ideas",
    });
    expect(swappedChat("methodology-ideas", null)).toBeNull();
    expect(swappedChat("methodology-ideas", "methodology-ideas")).toBeNull();
  });

  it("повторный клик по открытой цитате её закрывает", () => {
    expect(
      toggledCitation(INITIAL_CITATION_KEY, INITIAL_CITATION_KEY)
    ).toBeNull();
    expect(toggledCitation(null, "a1:2")).toBe("a1:2");
  });

  it("карточка правок говорит «1 файл»", () => {
    expect(editsLabel(1)).toBe("Изменения в папке · 1 файл");
  });
});

describe("кадр документа", () => {
  it("правки агента в тексте начального кадра не включаются", () => {
    expect(showsAgentDiff()).toBe(false);
  });

  it("исходный вид вставляет таблицу перед последним абзацем", () => {
    const markdown = [
      "Текст.",
      "",
      "При этом остаются открытыми вопросы качества источников и академической честности",
    ].join("\n");
    const source = chapterSource(markdown);
    expect(source).toContain(CHAPTER_TABLE.title);
    expect(source.indexOf(CHAPTER_TABLE.title)).toBeLessThan(
      source.indexOf("При этом остаются")
    );
  });

  it("чип источников собирает область и тег из настроек папки", () => {
    expect(
      folderSourceChip(
        {
          mode: "custom",
          scopeIds: ["theory"],
          tags: ["вуз/методички"],
          sourceIds: [],
        },
        [{ id: "theory", name: "Теория" }]
      )
    ).toEqual({ areas: "Теория", tags: "#вуз/методички", empty: false });
  });

  it("режим всей библиотеки подписывается «Все источники»", () => {
    expect(
      folderSourceChip(
        { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
        []
      ).areas
    ).toBe("Все источники");
  });
});
