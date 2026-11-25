import { describe, expect, it } from "vitest";

import { sourceColumnTitle, sourceColumnZones } from "@/features/sources/zones";

describe("зоны колонки источников", () => {
  it("начинает список с областей и кончает источниками", () => {
    expect(sourceColumnZones.map((zone) => zone.label)).toEqual([
      "Области",
      "Теги",
      "Базы знаний",
      "Источники",
    ]);
  });

  it("называет открытую зону её заголовком", () => {
    expect(sourceColumnTitle("sources")).toBe("Источники");
    expect(sourceColumnTitle("bases")).toBe("Базы знаний");
  });
});
