import { describe, expect, it } from "vitest";

import {
  assistantChanges,
  assistantFromPreset,
} from "@/features/chats/assistant";
import { PRESETS } from "@/mocks/presets";

const preset = PRESETS[0]!;

describe("chat assistant", () => {
  it("starts as an exact copy of the preset", () => {
    expect(assistantChanges(assistantFromPreset(preset), preset)).toEqual([]);
  });

  it("lists what differs from the preset", () => {
    const assistant = {
      ...assistantFromPreset(preset),
      model: "haiku-5.5" as const,
      disabledTools: ["web_search" as const],
    };
    expect(assistantChanges(assistant, preset)).toEqual([
      "модель",
      "инструменты",
    ]);
  });
});
