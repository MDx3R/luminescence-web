import { describe, expect, it } from "vitest";

import {
  createPreset,
  defaultName,
  presetCopySummary,
} from "@/features/library/create";
import { LIBRARY_PUBLIC } from "@/mocks/library";
import { PRESETS } from "@/mocks/presets";

const styleEditor = PRESETS.find((preset) => preset.id === "style-editor")!;
const hiddenPrompt = LIBRARY_PUBLIC.presets.find(
  (item) => item.preset.promptHidden
)!.preset;

describe("defaultName", () => {
  it("marks a copy of your own preset", () => {
    expect(defaultName({ name: "Редактор", source: "mine" })).toBe(
      "Редактор (копия)"
    );
    expect(defaultName({ name: "Редактор", source: "templates" })).toBe(
      "Редактор"
    );
    expect(defaultName(null)).toBe("Новый пресет");
  });
});

describe("createPreset", () => {
  it("copies a preset as a new unpublished one", () => {
    const copy = createPreset(styleEditor, {
      id: "copy",
      name: "Редактор 2",
      description: "",
    });
    expect(copy).toMatchObject({
      id: "copy",
      name: "Редактор 2",
      role: styleEditor.role,
      config: styleEditor.config,
      isNew: true,
      isDefault: false,
    });
    expect(copy.publication).toBeUndefined();
  });

  it("starts an empty preset from the defaults", () => {
    expect(
      createPreset(null, { id: "p", name: "пустой", description: "Мой" })
    ).toMatchObject({
      initial: "П",
      role: "Мой",
      model: "auto",
      category: "Общие",
      isNew: true,
    });
  });
});

describe("presetCopySummary", () => {
  it("warns that the author hid the prompt", () => {
    expect(presetCopySummary(hiddenPrompt).lines[0]).toBe(
      "Системный промпт · скрыт автором"
    );
    expect(presetCopySummary(null).lines[0]).toBe(
      "Модель Auto · температура 0.5"
    );
  });
});
