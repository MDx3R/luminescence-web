import { describe, expect, it } from "vitest";

import { nextHeadingLevel } from "@/features/documents/editor/heading-level";

describe("nextHeadingLevel", () => {
  it("cycles heading levels", () => {
    expect(nextHeadingLevel(1)).toBe(2);
    expect(nextHeadingLevel(2)).toBe(3);
    expect(nextHeadingLevel(3)).toBe(1);
  });

  it("starts over from an unknown level", () => {
    expect(nextHeadingLevel(0)).toBe(1);
  });
});
