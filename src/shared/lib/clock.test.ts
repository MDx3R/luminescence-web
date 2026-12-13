import { afterEach, describe, expect, it } from "vitest";

import { DEMO_NOW, getNow, setClockOverride } from "./clock";

describe("clock", () => {
  afterEach(() => {
    setClockOverride(null);
  });

  it("returns deterministic DEMO_NOW by default in node environment", () => {
    expect(getNow()).toBe(DEMO_NOW);
  });

  it("respects explicit clock override and resets cleanly", () => {
    setClockOverride("2026-11-03T12:00:00+03:00");
    expect(getNow()).toBe("2026-11-03T12:00:00+03:00");

    setClockOverride(null);
    expect(getNow()).toBe(DEMO_NOW);
  });
});
