import { describe, expect, it } from "vitest";

import { profileStatistics } from "@/features/profile/statistics";
import { profileUsage } from "@/features/profile/usage";

const plain = (value: string) => value.replace(/\s/g, " ");

describe("лимиты профиля", () => {
  it("держит Free у потолка сообщений и поднимает потолок на Базовом", () => {
    const free = profileUsage("free").find((row) => row.label === "Сообщения");
    const plus = profileUsage("plus").find((row) => row.label === "Сообщения");

    expect(free).toEqual({
      label: "Сообщения",
      value: "462 из 500",
      percent: 92,
      tone: "warning",
    });
    expect(plain(plus?.value ?? "")).toBe("1 284 из 5 000");
    expect(plus?.tone).toBe("accent");
    expect(plus?.percent).toBe(26);
  });

  it("держит потолки Профессионального между Базовым и Teams", () => {
    const ceiling = (plan: "plus" | "pro" | "teams", label: string) => {
      const value = profileUsage(plan).find(
        (row) => row.label === label
      )?.value;
      return Number(
        plain(value ?? "")
          .replace(/^.*из\s*/, "")
          .replace(/\D/g, "")
      );
    };

    expect(ceiling("plus", "Сообщения")).toBeLessThan(
      ceiling("pro", "Сообщения")
    );
    expect(ceiling("pro", "Сообщения")).toBeLessThan(
      ceiling("teams", "Сообщения")
    );
    expect(ceiling("plus", "Источники")).toBeLessThan(
      ceiling("pro", "Источники")
    );
    expect(ceiling("pro", "Источники")).toBeLessThan(
      ceiling("teams", "Источники")
    );
  });

  it("отдаёт самую длинную долю токенов самому занятому агенту", () => {
    const agents = profileStatistics("days").agents;
    const busiest = agents.reduce((best, agent) =>
      agent.percent > best.percent ? agent : best
    );

    expect(agents).toHaveLength(5);
    expect(busiest.percent).toBe(100);
    expect(profileStatistics("days").totalLabel).toMatch(/за 30 дней$/);
  });
});
