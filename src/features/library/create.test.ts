import { describe, expect, it } from "vitest";

import {
  createPreset,
  defaultName,
  draftHref,
  graphCopySummary,
  parseDraftParams,
  presetCopySummary,
  toDraftGraph,
} from "@/features/library/create";
import { COURSEWORK_GRAPH_ID, GRAPHS } from "@/mocks/graphs";
import { EMPTY_GRAPH, LIBRARY_PUBLIC } from "@/mocks/library";
import { PRESETS } from "@/mocks/presets";

const coursework = GRAPHS.find((graph) => graph.id === COURSEWORK_GRAPH_ID)!;
const styleEditor = PRESETS.find((preset) => preset.id === "style-editor")!;
const hiddenPrompt = LIBRARY_PUBLIC.presets.find(
  (item) => item.preset.promptHidden
)!.preset;

describe("draft address", () => {
  it("keeps the base, name and description", () => {
    const href = draftHref({
      base: { source: "templates", id: "template-essay" },
      name: "Эссе по истории",
      description: "Для семинара",
    });
    const params = new URLSearchParams(href.split("?")[1]);
    expect(href.startsWith("/graphs/new?")).toBe(true);
    expect(parseDraftParams(params)).toEqual({
      base: { source: "templates", id: "template-essay" },
      name: "Эссе по истории",
      description: "Для семинара",
    });
  });

  it("falls back to an empty agent", () => {
    expect(
      parseDraftParams(new URLSearchParams("source=elsewhere&base=x"))
    ).toEqual({ base: null, name: "Новый агент", description: "" });
  });
});

describe("defaultName", () => {
  it("marks a copy of your own entity", () => {
    expect(defaultName("graph", { name: "Эссе", source: "mine" })).toBe(
      "Эссе (копия)"
    );
    expect(defaultName("graph", { name: "Эссе", source: "templates" })).toBe(
      "Эссе"
    );
    expect(defaultName("preset", null)).toBe("Новый пресет");
  });
});

describe("toDraftGraph", () => {
  it("copies the graph under the draft id without versions", () => {
    const draft = toDraftGraph(coursework, {
      name: "моя курсовая",
      description: "",
    });
    expect(draft).toMatchObject({
      id: "new",
      name: "моя курсовая",
      initial: "М",
      versions: [],
    });
    expect(draft.nodes).toBe(coursework.nodes);
    expect(draft.settings.description).toBe(coursework.settings.description);
    expect(draft.settings.visibility).toBe("private");
  });

  it("uses the new description when it is given", () => {
    expect(
      toDraftGraph(EMPTY_GRAPH, { name: "А", description: "Своё" }).settings
        .description
    ).toBe("Своё");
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

describe("copy summaries", () => {
  it("lists what a graph copy takes", () => {
    expect(graphCopySummary(coursework).lines).toContain(
      "5 агентов · 3 hilt с их пресетами"
    );
    expect(graphCopySummary(null).lines).toEqual([
      "Пустой холст со входом и выходом",
    ]);
  });

  it("warns that the author hid the prompt", () => {
    expect(presetCopySummary(hiddenPrompt).lines[0]).toBe(
      "Системный промпт · скрыт автором"
    );
    expect(presetCopySummary(null).lines[0]).toBe(
      "Модель Auto · температура 0.5"
    );
  });
});
