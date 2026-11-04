import { describe, expect, it } from "vitest";

import { parseOptionalCount, portablePreset } from "@/features/presets/model";
import { PRESETS } from "@/mocks/presets";

describe("parseOptionalCount", () => {
  it("reads whole numbers and treats an empty field as no limit", () => {
    expect(parseOptionalCount(" 8000 ")).toBe(8000);
    expect(parseOptionalCount("")).toBeNull();
  });

  it("rejects anything but digits", () => {
    expect(parseOptionalCount("1.5")).toBeUndefined();
    expect(parseOptionalCount("-3")).toBeUndefined();
    expect(parseOptionalCount("abc")).toBeUndefined();
  });
});

describe("portablePreset", () => {
  it("leaves out the id and session marks", () => {
    const [preset] = PRESETS;
    if (!preset) throw new Error("Нет демо-пресетов");
    const exported = portablePreset({ ...preset, isNew: true });
    expect(exported).not.toHaveProperty("id");
    expect(exported).not.toHaveProperty("isNew");
    expect(exported).not.toHaveProperty("isDefault");
    expect(exported.config).toEqual(preset.config);
  });
});
