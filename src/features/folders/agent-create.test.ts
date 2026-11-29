import { describe, expect, it } from "vitest";

import {
  CREATE_PRESETS,
  createdAgentFace,
  DEFAULT_AGENT_ICON,
  fieldsFromPreset,
  filterCreatePresets,
  iconLetters,
  iconModes,
} from "@/features/folders/agent-create";

describe("iconModes", () => {
  it("hides the photo tab unless the caller passes photo", () => {
    expect(iconModes().map(([, label]) => label)).toEqual([
      "Буква",
      "Знак",
      "Эмодзи",
    ]);
    expect(iconModes(true).map(([, label]) => label)).toEqual([
      "Буква",
      "Знак",
      "Эмодзи",
      "Фото",
    ]);
  });
});

describe("CREATE_PRESETS", () => {
  it("lists the five folder agents from the mock, not the app catalog", () => {
    expect(CREATE_PRESETS.map((preset) => preset.name)).toEqual([
      "Аналитик литературы",
      "Нормоконтроль",
      "Научный редактор",
      "Статистик",
      "Переводчик",
    ]);
    expect(CREATE_PRESETS[0]).toMatchObject({
      tint: "var(--amber-tint)",
      hue: "var(--amber)",
      description: "Ищет и сравнивает статьи, ведёт обзор",
    });
    expect(CREATE_PRESETS.map((preset) => [preset.tint, preset.hue])).toEqual([
      ["var(--amber-tint)", "var(--amber)"],
      ["var(--csv-tint)", "var(--csv)"],
      ["var(--accent-tint)", "var(--accent)"],
      ["var(--teal-tint)", "var(--teal)"],
      ["var(--tag-tint)", "var(--tag)"],
    ]);
  });

  it("copies the preset glyph, color and category instead of keeping the pen", () => {
    const statistician = CREATE_PRESETS.find(
      (preset) => preset.name === "Статистик"
    );
    expect(statistician).toBeDefined();
    const next = fieldsFromPreset(statistician!, { name: "", role: "" });
    expect(next).toMatchObject({
      name: "Статистик",
      role: "Считает, проверяет гипотезы, строит графики",
      category: "Математика",
      kind: "glyph",
      glyph: "chart",
      hueIndex: 1,
    });
    expect(createdAgentFace({ ...DEFAULT_AGENT_ICON, ...next })).toMatchObject({
      kind: "glyph",
      glyph: "chart",
      tint: "var(--teal-tint)",
      hue: "var(--teal)",
    });
  });

  it("keeps a typed name and still takes the preset glyph", () => {
    const translator = CREATE_PRESETS[4]!;
    expect(
      fieldsFromPreset(translator, { name: "Свой", role: "Уже описан" })
    ).toMatchObject({
      name: "Свой",
      role: "Уже описан",
      glyph: "lang",
      category: "Перевод",
    });
  });

  it("filters by name and description", () => {
    expect(filterCreatePresets("гост").map((preset) => preset.name)).toEqual([
      "Нормоконтроль",
    ]);
    expect(filterCreatePresets("нет такого")).toEqual([]);
  });
});

describe("iconLetters", () => {
  it("keeps typed letters, including lowercase, and uppercases only the name fallback", () => {
    expect(iconLetters("аб", "Методолог")).toBe("аб");
    expect(iconLetters("a", "Текст")).toBe("a");
    expect(iconLetters("", "Методолог")).toBe("М");
  });
});
