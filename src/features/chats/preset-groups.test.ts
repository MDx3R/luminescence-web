import { describe, expect, it } from "vitest";

import { orchestratorName } from "@/features/chats/assistant";
import { groupOrchestratorPresets } from "@/features/chats/preset-groups";
import { PRESETS } from "@/mocks/presets";

describe("groupOrchestratorPresets", () => {
  it("puts the selected agent and the mock recents ahead of categories", () => {
    const groups = groupOrchestratorPresets(
      PRESETS,
      "universal-assistant",
      "",
      orchestratorName
    );
    expect(groups.map((group) => group.title)).toEqual([
      "Недавние",
      "Исследование",
      "Проверка",
      "Данные",
      "Письмо",
    ]);
    expect(groups[0]?.presets.map((preset) => preset.id)).toEqual([
      "universal-assistant",
      "literature-analyst",
      "methodologist",
    ]);
    expect(
      groups.flatMap((group) => group.presets).map((preset) => preset.id)
    ).toEqual(expect.arrayContaining(PRESETS.map((preset) => preset.id)));
  });

  it("searches by the short name, role and category", () => {
    const groups = groupOrchestratorPresets(
      PRESETS,
      "universal-assistant",
      "универсальный",
      orchestratorName
    );
    expect(groups).toEqual([
      {
        title: "Найдено · 1",
        presets: [expect.objectContaining({ id: "universal-assistant" })],
      },
    ]);
  });

  it("returns no groups when nothing matches", () => {
    expect(
      groupOrchestratorPresets(PRESETS, "universal-assistant", "нет такого")
    ).toEqual([]);
  });
});
