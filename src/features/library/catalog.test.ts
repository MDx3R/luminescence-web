import { describe, expect, it } from "vitest";

import {
  authorLine,
  authorTitle,
  categoryChips,
  countCatalog,
  filterCatalog,
  itemKind,
  itemMeta,
  mineCatalog,
  publicCatalog,
} from "@/features/library/catalog";
import type { Preset } from "@/features/presets/model";
import { GRAPHS } from "@/mocks/graphs";
import { LIBRARY_PUBLIC, LIBRARY_TEMPLATES } from "@/mocks/library";
import { PRESETS } from "@/mocks/presets";

const styleEditor = PRESETS.find((preset) => preset.id === "style-editor")!;
const translator = PRESETS.find((preset) => preset.id === "translator")!;

function linkPublished(preset: Preset): Preset {
  return {
    ...preset,
    publication: {
      visibility: "link",
      name: preset.name,
      description: preset.role,
      category: preset.category,
      showPrompt: true,
      copies: 0,
    },
  };
}

describe("mineCatalog", () => {
  it("shows your graphs and presets without an author", () => {
    const mine = mineCatalog(GRAPHS, PRESETS);
    expect(mine.graphs).toHaveLength(GRAPHS.length);
    expect(mine.presets.every((item) => item.author === null)).toBe(true);
    expect(
      mine.presets.find((item) => item.preset.id === "style-editor")?.copies
    ).toBe(46);
  });
});

describe("publicCatalog", () => {
  it("adds your public presets as the library card shows them", () => {
    const published = publicCatalog(LIBRARY_PUBLIC, [
      {
        ...styleEditor,
        publication: {
          ...styleEditor.publication!,
          name: "Редактор (публичный)",
          showPrompt: false,
        },
      },
    ]);
    const mine = published.presets.find((item) => item.author === null);
    expect(mine?.preset).toMatchObject({
      id: "style-editor",
      name: "Редактор (публичный)",
      promptHidden: true,
    });
  });

  it("skips presets published by link", () => {
    const published = publicCatalog(LIBRARY_PUBLIC, [
      linkPublished(translator),
    ]);
    expect(published.presets).toHaveLength(LIBRARY_PUBLIC.presets.length);
  });
});

describe("filterCatalog", () => {
  it("lists graphs before presets", () => {
    const items = filterCatalog(LIBRARY_TEMPLATES, "all", null);
    expect(items.map((item) => item.kind)).toEqual([
      ...LIBRARY_TEMPLATES.graphs.map(() => "graph"),
      ...LIBRARY_TEMPLATES.presets.map(() => "preset"),
    ]);
  });

  it("keeps only presets of the chosen category", () => {
    const items = filterCatalog(LIBRARY_TEMPLATES, "presets", "Исследование");
    expect(
      items.map((item) => item.kind === "preset" && item.preset.id)
    ).toEqual(["template-supervisor", "template-literature"]);
  });
});

describe("filterCatalog with «Все»", () => {
  it("ignores the category chosen under «Пресеты»", () => {
    expect(filterCatalog(LIBRARY_TEMPLATES, "all", "Данные")).toHaveLength(
      LIBRARY_TEMPLATES.graphs.length + LIBRARY_TEMPLATES.presets.length
    );
  });
});

describe("countCatalog", () => {
  it("counts every type", () => {
    expect(countCatalog(LIBRARY_PUBLIC)).toEqual({
      all: 4,
      graphs: 2,
      presets: 2,
    });
  });
});

describe("categoryChips", () => {
  it("shows categories with presets and keeps the chosen empty one", () => {
    expect(categoryChips(LIBRARY_PUBLIC.presets, "Данные")).toEqual([
      { category: "Общие", count: 1 },
      { category: "Данные", count: 0 },
      { category: "Проверка", count: 1 },
    ]);
  });
});

describe("card text", () => {
  const [template] = LIBRARY_TEMPLATES.presets;
  const [publicGraph] = LIBRARY_PUBLIC.graphs;

  it("describes presets by model and tools, graphs by their shape", () => {
    expect(itemKind(template!)).toBe("пресет · исследование");
    expect(itemMeta(template!)).toBe("Auto · 1 инстр.");
    expect(itemKind(publicGraph!)).toBe("агент · граф");
    expect(itemMeta(publicGraph!)).toBe("3 агента · 1 hilt");
  });

  it("names the author with copies", () => {
    expect(authorLine(publicGraph!, "public")).toEqual({
      text: "Мария Л. · 540 копий",
      published: false,
    });
    expect(authorTitle(template!)).toBe("Шаблон Luminescence");
    expect(authorTitle(publicGraph!)).toBe("Автор: Мария Л.");
  });

  it("shows the publication status of your preset", () => {
    const mine = mineCatalog([], [styleEditor, linkPublished(translator)]);
    const [published, byLink] = mine.presets;
    expect(authorLine(published!, "mine")).toEqual({
      text: "опубликован · 46 копий",
      published: true,
    });
    expect(authorLine(published!, "public")?.text).toBe("вы · 46 копий");
    expect(authorLine(byLink!, "mine")?.text).toBe("опубликован по ссылке");
    expect(authorTitle(byLink!)).toBe("Ваш пресет");
  });

  it("has no author line for an unpublished preset of yours", () => {
    const [item] = mineCatalog([], [translator]).presets;
    expect(authorLine(item!, "mine")).toBeNull();
  });
});
