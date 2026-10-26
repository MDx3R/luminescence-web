import { describe, expect, it } from "vitest";

import {
  buildPaletteSections,
  filterPaletteSections,
} from "@/features/graph-editor/model/palette";

const sections = buildPaletteSections(["Методолог", "Писатель"], {
  tools: ["HTTP-запрос", "Песочница кода"],
  groups: ["Веб-поиск"],
  control: ["HILT, проверка человеком"],
});

describe("buildPaletteSections", () => {
  it("starts the agents section with an empty agent", () => {
    expect(sections[0]?.items).toEqual([
      "Пустой агент",
      "Методолог",
      "Писатель",
    ]);
  });
});

describe("filterPaletteSections", () => {
  it("keeps only matching items and drops empty sections", () => {
    const result = filterPaletteSections(sections, "ПЕСОЧ");
    expect(result).toHaveLength(1);
    expect(result[0]?.items).toEqual(["Песочница кода"]);
  });

  it("returns everything for a blank query", () => {
    expect(filterPaletteSections(sections, "  ")).toBe(sections);
  });
});
