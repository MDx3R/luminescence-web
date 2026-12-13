import { describe, expect, it } from "vitest";

import {
  buildProfileActivity,
  buildProfileStatistics,
} from "@/entities/account/model/statistics";
import { getNow } from "@/shared/lib/clock";

describe("account statistics and activity heatmap", () => {
  it("builds deterministic 30-day and 12-month statistics from app clock", () => {
    const now = getNow();
    const days = buildProfileStatistics("days", now);
    const months = buildProfileStatistics("months", now);

    expect(days.kpis).toHaveLength(4);
    expect(days.columns).toHaveLength(30);
    expect(months.columns).toHaveLength(12);
    expect(days.series.map((item) => item.name)).toEqual([
      "Универсальный",
      "Курсовая работа",
      "Научный редактор",
      "Репетитор английского",
      "Другие",
    ]);
    expect(days.paths).toHaveLength(5);
    expect(days.paths[0]?.d.startsWith("M")).toBe(true);
    expect(days.models[0]?.split.map((part) => part.color)).toContain(
      "var(--chart-deep)"
    );
    expect(days.runParts.map((part) => part.color)).toEqual([
      "var(--chart-7)",
      "var(--chart-8)",
      "var(--line-check)",
    ]);
  });

  it("builds a full 52-week activity heatmap compatible with Activity UI", () => {
    const activity = buildProfileActivity(getNow());

    expect(activity.days).toEqual(["Пн", "", "Ср", "", "Пт", "", ""]);
    expect(activity.months).toHaveLength(52);
    expect(activity.cells.length).toBeGreaterThanOrEqual(51 * 7 + 1);
    expect(activity.cells.length).toBeLessThanOrEqual(52 * 7);
    expect(activity.summary).toMatch(/за год$/);
    for (const cell of activity.cells) {
      expect(cell.level).toBeGreaterThanOrEqual(0);
      expect(cell.level).toBeLessThanOrEqual(4);
      expect(cell.tip.length).toBeGreaterThan(0);
    }
  });
});
