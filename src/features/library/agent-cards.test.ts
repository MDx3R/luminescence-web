import { describe, expect, it } from "vitest";

import {
  LIBRARY_CARDS,
  cardsInSection,
  categoryCounts,
  filterLibraryCards,
} from "@/features/library/agent-cards";

describe("agent library cards", () => {
  it("keeps the template and community counts from the mock", () => {
    expect(cardsInSection(LIBRARY_CARDS, "templates")).toHaveLength(6);
    expect(cardsInSection(LIBRARY_CARDS, "community")).toHaveLength(10);
  });

  it("filters by category and finds an author", () => {
    const templates = cardsInSection(LIBRARY_CARDS, "templates");
    expect(filterLibraryCards(templates, "", "Перевод", "popular")).toEqual([
      expect.objectContaining({ id: "translator" }),
    ]);
    expect(
      filterLibraryCards(LIBRARY_CARDS, "соколова", null, "name").map(
        (card) => card.id
      )
    ).toEqual(["antiplagiat", "vak"]);
  });

  it("sorts popular cards by copies and counts categories in group order", () => {
    const [first] = filterLibraryCards(
      cardsInSection(LIBRARY_CARDS, "templates"),
      "",
      null,
      "popular"
    );
    expect(first?.id).toBe("helper");
    expect(categoryCounts(cardsInSection(LIBRARY_CARDS, "templates"))).toEqual([
      { category: "Исследование", count: 2 },
      { category: "Учёба", count: 2 },
      { category: "Перевод", count: 1 },
      { category: "Данные и код", count: 1 },
    ]);
    expect(categoryCounts(cardsInSection(LIBRARY_CARDS, "community"))).toEqual([
      { category: "Проверка", count: 2 },
      { category: "Учёба", count: 1 },
      { category: "Письмо", count: 1 },
      { category: "Презентации", count: 1 },
      { category: "Данные и код", count: 1 },
      { category: "Программирование", count: 1 },
      { category: "Право", count: 1 },
      { category: "Экономика", count: 1 },
      { category: "Карьера", count: 1 },
    ]);
    expect(
      categoryCounts(cardsInSection(LIBRARY_CARDS, "mine")).map(
        (item) => item.category
      )
    ).toEqual(["Исследование", "Письмо"]);
  });

  it("keeps versions, scores and knowledge from the running mock", () => {
    const helper = LIBRARY_CARDS.find((card) => card.id === "helper");
    const literature = LIBRARY_CARDS.find((card) => card.id === "literature");
    const economist = LIBRARY_CARDS.find((card) => card.id === "economist");
    const mine = cardsInSection(LIBRARY_CARDS, "mine").map((card) => card.name);
    expect(helper).toMatchObject({ version: "v3", published: "10 окт." });
    expect(literature).toMatchObject({
      version: "v3",
      knowledge:
        "Автор приложил «Обзоры RAG» · 6 док. Плюс документы папки, куда добавите",
    });
    expect(economist).toMatchObject({ score: 3, copies: 520 });
    expect(mine).toEqual(["Корректор по ГОСТ", "Научный руководитель"]);
    expect(literature?.usage.month.deltas).toEqual([
      "+14%",
      "+9%",
      "+11%",
      "+6%",
    ]);
  });

  it("takes glyph and hue from the running archive", () => {
    const face = (name: string, author: string) =>
      LIBRARY_CARDS.find(
        (card) => card.name === name && card.author === author
      );
    expect(face("Помощник по общим вопросам", "Luminescence")).toMatchObject({
      glyph: "sparkle",
      hue: 7,
    });
    expect(face("Исследователь литературы", "Luminescence")).toMatchObject({
      glyph: "book",
      hue: 0,
    });
    expect(face("Научный руководитель", "Luminescence")).toMatchObject({
      glyph: "cap",
      hue: 1,
    });
    expect(face("Аннотатор", "Luminescence")).toMatchObject({
      glyph: "pen",
      hue: 3,
    });
    expect(face("Переводчик научных текстов", "Luminescence")).toMatchObject({
      glyph: "lang",
      hue: 2,
    });
    expect(face("Консультант по статистике", "Luminescence")).toMatchObject({
      glyph: "chart",
      hue: 2,
    });
    expect(face("Рецензент ВАК", "Ирина Соколова")).toMatchObject({
      glyph: "target",
      hue: 4,
    });
    expect(face("Редактор научного стиля", "Мария Петрова")).toMatchObject({
      glyph: "pen",
      hue: 5,
    });
    expect(face("Тренер по защите", "Алексей Ким")).toMatchObject({
      glyph: "talk",
      hue: 6,
    });
    expect(face("Помощник по pandas", "Data Club ВШЭ")).toMatchObject({
      glyph: "code",
      hue: 1,
    });
    expect(face("Антиплагиат-консультант", "Ирина Соколова")).toMatchObject({
      glyph: "shield",
      hue: 7,
    });
    expect(face("Научный руководитель", "Вы")).toMatchObject({
      glyph: "cap",
      hue: 1,
    });
    expect(face("Корректор по ГОСТ", "Вы")).toMatchObject({
      glyph: "shield",
      hue: 6,
    });
    expect(face("Юрист по договорам", "Юрклиника МГУ")).toMatchObject({
      glyph: "law",
      hue: 4,
    });
    expect(face("Экономист-аналитик", "Пётр Орлов")).toMatchObject({
      glyph: "chart",
      hue: 3,
    });
    expect(face("Мастер презентаций", "Анна Белова")).toMatchObject({
      glyph: "star",
      hue: 5,
    });
    expect(face("Код-ревьюер", "Data Club ВШЭ")).toMatchObject({
      glyph: "code",
      hue: 1,
    });
    expect(face("Карьерный консультант", "Центр карьеры")).toMatchObject({
      glyph: "rocket",
      hue: 7,
    });
  });
});
