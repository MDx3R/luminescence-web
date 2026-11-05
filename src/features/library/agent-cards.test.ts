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

  it("sorts popular cards by copies and counts categories", () => {
    const [first] = filterLibraryCards(
      cardsInSection(LIBRARY_CARDS, "templates"),
      "",
      null,
      "popular"
    );
    expect(first?.id).toBe("helper");
    expect(categoryCounts(cardsInSection(LIBRARY_CARDS, "templates"))).toEqual(
      expect.arrayContaining([
        { category: "Исследование", count: 2 },
        { category: "Учёба", count: 2 },
      ])
    );
  });
});
