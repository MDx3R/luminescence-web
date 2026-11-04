import { describe, expect, it } from "vitest";

import {
  authorLine,
  authorTitle,
  categoryChips,
  filterPresets,
  itemKind,
  itemMeta,
  mineCatalog,
  publicCatalog,
} from "@/features/library/catalog";
import type { Preset } from "@/features/presets/model";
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
  it("shows your presets without an author", () => {
    const mine = mineCatalog(PRESETS);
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

describe("filterPresets", () => {
  it("keeps only presets of the chosen category", () => {
    const items = filterPresets(LIBRARY_TEMPLATES.presets, "Исследование");
    expect(items.map((item) => item.preset.id)).toEqual([
      "template-supervisor",
      "template-literature",
    ]);
  });

  it("returns every preset when no category is chosen", () => {
    expect(filterPresets(LIBRARY_TEMPLATES.presets, null)).toHaveLength(
      LIBRARY_TEMPLATES.presets.length
    );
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
  const [published] = LIBRARY_PUBLIC.presets;

  it("describes a preset by its category, model and tools", () => {
    expect(itemKind(template!)).toBe("пресет · исследование");
    expect(itemMeta(template!)).toBe("Auto · 1 инстр.");
  });

  it("names the author with copies", () => {
    expect(authorLine(published!, "public")).toEqual({
      text: "Ирина К. · 312 копий",
      published: false,
    });
    expect(authorTitle(template!)).toBe("Шаблон Luminescence");
    expect(authorTitle(published!)).toBe("Автор: Ирина К.");
  });

  it("shows the publication status of your preset", () => {
    const mine = mineCatalog([styleEditor, linkPublished(translator)]);
    const [own, byLink] = mine.presets;
    expect(authorLine(own!, "mine")).toEqual({
      text: "опубликован · 46 копий",
      published: true,
    });
    expect(authorLine(own!, "public")?.text).toBe("вы · 46 копий");
    expect(authorLine(byLink!, "mine")?.text).toBe("опубликован по ссылке");
    expect(authorTitle(byLink!)).toBe("Ваш пресет");
  });

  it("has no author line for an unpublished preset of yours", () => {
    const [item] = mineCatalog([translator]).presets;
    expect(authorLine(item!, "mine")).toBeNull();
  });
});
