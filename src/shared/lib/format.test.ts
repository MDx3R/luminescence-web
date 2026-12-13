import { describe, expect, it } from "vitest";

import {
  formatClock,
  formatDayTime,
  formatInteger,
  formatRelevance,
  formatRubles,
  formatSeconds,
  formatShare,
  formatTimer,
  formatThousands,
  formatWholeSeconds,
} from "@/shared/lib/format";

// Intl ставит неразрывный пробел между разрядами.
const plain = (value: string) => value.replace(/\s/g, " ");

describe("format", () => {
  it("formats numbers the Russian way", () => {
    expect(plain(formatInteger(18400))).toBe("18 400");
    expect(formatThousands(18400)).toBe("18,4 тыс.");
    expect(formatRubles(2.1)).toBe("2,1 ₽");
    expect(formatRelevance(0.9)).toBe("0,90");
  });

  it("formats durations", () => {
    expect(formatSeconds(14000)).toBe("14,0 с");
    expect(formatSeconds(300)).toBe("0,3 с");
    expect(formatWholeSeconds(13600)).toBe("14 с");
  });

  it("formats the recording timer", () => {
    expect(formatTimer(7)).toBe("0:07");
    expect(formatTimer(65)).toBe("1:05");
  });

  it("formats the time of day in Moscow", () => {
    expect(formatClock("2026-10-25T11:02:00Z")).toBe("14:02");
  });

  it("formats day and time in Moscow", () => {
    expect(formatDayTime("2026-10-24T12:40:00Z")).toBe("24.10 15:40");
  });

  it("rounds shares and marks tiny ones", () => {
    expect(formatShare(10640, 18400)).toBe("58%");
    expect(formatShare(60, 18400)).toBe("<1%");
  });
});
