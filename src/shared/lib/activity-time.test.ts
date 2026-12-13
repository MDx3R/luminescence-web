import { describe, expect, it } from "vitest";

import { formatActivityTime } from "@/shared/lib/activity-time";
import { DEMO_NOW } from "@/shared/lib/clock";

const NOW = DEMO_NOW;

describe("formatActivityTime", () => {
  it.each([
    ["2026-10-25T14:04:00+03:00", null],
    ["2026-10-25T12:05:00+03:00", "2 ч"],
    ["2026-10-22T14:10:00+03:00", "3 дня"],
    ["2026-10-24T10:00:00+03:00", "1 день"],
    ["2026-10-18T14:10:00+03:00", "нед."],
    ["2026-10-02T12:00:00+03:00", "02.10"],
  ])("formats %s as %s", (at, expected) => {
    expect(formatActivityTime(at, NOW)).toBe(expected);
  });
});
