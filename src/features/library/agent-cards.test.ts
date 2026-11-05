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
});
