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
      tint: "#FEF3E2",
      hue: "#B45309",
      description: "Ищет и сравнивает статьи, ведёт обзор",
    });
    expect(CREATE_PRESETS.map((preset) => [preset.tint, preset.hue])).toEqual([
      ["#FEF3E2", "#B45309"],
      ["#E7F6EC", "#15803D"],
      ["#EEEEFB", "#5B5BD6"],
      ["#E0F2F7", "#0E7490"],
      ["#F3E8FF", "#7C3AED"],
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
      tint: "#E0F2F7",
      hue: "#0E7490",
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
