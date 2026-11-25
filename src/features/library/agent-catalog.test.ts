import { describe, expect, it } from "vitest";

import {
  addedTip,
  buildCatalogFrame,
  formatCopies,
  freshTip,
  possessionMark,
  toggledCategory,
} from "@/features/library/agent-catalog";
import { AGENT_LIBRARY } from "@/mocks/agent-library";

const templates = {
  section: "templates",
  query: "",
  category: null,
  sort: "popular",
  categoryQuery: "",
} as const;

describe("каталог библиотеки", () => {
  it("считает разделы снимка артборда", () => {
    const frame = buildCatalogFrame(AGENT_LIBRARY, templates);
    expect(frame.counts).toEqual({ templates: 6, community: 10, mine: 2 });
  });

  it("сортирует шаблоны по копиям и прячет «Ещё», когда категорий мало", () => {
    const frame = buildCatalogFrame(AGENT_LIBRARY, templates);
    expect(frame.cards.map((card) => card.id)).toEqual([
      "l5",
      "l2",
      "l1",
      "l4",
      "l13",
      "l3",
    ]);
    expect(frame.more).toBeNull();
    expect(frame.chips.map((chip) => chip.label)).toEqual([
      "Все",
      "Исследование",
      "Учёба",
      "Перевод",
      "Данные и код",
    ]);
  });

  it("оставляет в сообществе пять чипов и четыре категории в «Ещё»", () => {
    const frame = buildCatalogFrame(AGENT_LIBRARY, {
      ...templates,
      section: "community",
    });
    expect(frame.more?.label).toBe("Ещё 4");
    expect(frame.chips.map((chip) => chip.label)).toEqual([
      "Все",
      "Проверка",
      "Учёба",
      "Письмо",
      "Презентации",
      "Данные и код",
    ]);
  });

  it("ищет автора внутри раздела и сбрасывается вместе с категорией", () => {
    const found = buildCatalogFrame(AGENT_LIBRARY, {
      ...templates,
      section: "community",
      query: "соколова",
    });
    expect(found.cards.map((card) => card.id)).toEqual(["l10", "l6"]);
    const empty = buildCatalogFrame(AGENT_LIBRARY, {
      ...templates,
      query: "соколова",
    });
    expect(empty.empty).toBe(true);
    expect(toggledCategory("Учёба", "Учёба")).toBeNull();
    expect(toggledCategory(null, "Учёба")).toBe("Учёба");
  });

  it("сортирует по новизне и по названию", () => {
    const newest = buildCatalogFrame(AGENT_LIBRARY, {
      ...templates,
      section: "community",
      sort: "new",
    });
    expect(newest.cards[0]?.id).toBe("l16");
    const named = buildCatalogFrame(AGENT_LIBRARY, {
      ...templates,
      section: "mine",
      sort: "name",
    });
    expect(named.cards.map((card) => card.name)).toEqual([
      "Корректор по ГОСТ",
      "Научный руководитель",
    ]);
  });

  it("форматирует копии и различает «ваш», «у вас» и новую версию", () => {
    expect(formatCopies(9870)).toBe("9,9 тыс.");
    expect(formatCopies(1000)).toBe("1 тыс.");
    expect(formatCopies(112)).toBe("112");
    const supervisor = AGENT_LIBRARY.find((card) => card.id === "l1");
    const editor = AGENT_LIBRARY.find((card) => card.id === "l7");
    const own = AGENT_LIBRARY.find((card) => card.id === "l11");
    expect(supervisor && possessionMark(supervisor)).toBe("added");
    expect(supervisor?.added && addedTip(supervisor.added)).toBe(
      "В Моих агентах"
    );
    expect(editor?.added && addedTip(editor.added)).toBe(
      "В папке «ML-курсовая»"
    );
    expect(own && possessionMark(own)).toBe("yours");
    expect(supervisor?.fresh && freshTip(supervisor.fresh)).toBe(
      "Автор обновил 3 нояб."
    );
  });

  it("фильтрует меню категорий и не даёт выбрать пустую", () => {
    const frame = buildCatalogFrame(AGENT_LIBRARY, {
      ...templates,
      section: "community",
      categoryQuery: "прав",
    });
    const titles = frame.more?.groups.map((group) => group.title);
    expect(titles).toEqual(["Предметные"]);
    const law = frame.more?.groups[0]?.items[0];
    expect(law).toMatchObject({ category: "Право", disabled: false, count: 1 });
    const none = buildCatalogFrame(AGENT_LIBRARY, {
      ...templates,
      section: "community",
      categoryQuery: "нет такой",
    });
    expect(none.more?.empty).toBe(true);
  });
});
