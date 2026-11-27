import { describe, expect, it } from "vitest";

import {
  profileActivity,
  profileStatistics,
} from "@/features/profile/statistics";
import { profileUsage, renewalLabel } from "@/features/profile/usage";

const plain = (value: string) => value.replace(/\s/g, " ");

describe("лимиты профиля", () => {
  it("держит Free у потолка сообщений и поднимает потолок на Pro", () => {
    const free = profileUsage("free").find((row) => row.label === "Сообщения");
    const pro = profileUsage("pro").find((row) => row.label === "Сообщения");

    expect(free).toEqual({
      label: "Сообщения",
      value: "462 из 500",
      percent: 92,
      tone: "warning",
    });
    expect(plain(pro?.value ?? "")).toBe("1 284 из 5 000");
    expect(pro?.tone).toBe("accent");
    expect(pro?.percent).toBe(26);
  });

  it("держит Plus ниже Pro, а у Enterprise сообщения как у Pro и больше источников", () => {
    const ceiling = (plan: "plus" | "pro" | "enterprise", label: string) => {
      const value = profileUsage(plan).find(
        (row) => row.label === label
      )?.value;
      return Number(
        plain(value ?? "")
          .replace(/^.*из\s*/, "")
          .replace(/\D/g, "")
      );
    };

    expect(ceiling("plus", "Сообщения")).toBe(2000);
    expect(ceiling("plus", "Сообщения")).toBeLessThan(
      ceiling("pro", "Сообщения")
    );
    expect(ceiling("enterprise", "Сообщения")).toBe(
      ceiling("pro", "Сообщения")
    );
    expect(ceiling("enterprise", "Запуски агентов")).toBe(
      ceiling("pro", "Запуски агентов")
    );
    expect(ceiling("plus", "Источники")).toBe(5);
    expect(ceiling("plus", "Источники")).toBeLessThan(
      ceiling("pro", "Источники")
    );
    expect(ceiling("pro", "Источники")).toBeLessThan(
      ceiling("enterprise", "Источники")
    );

    const enterprise = Object.fromEntries(
      profileUsage("enterprise").map((row) => [row.label, plain(row.value)])
    );
    expect(enterprise["Сообщения"]).toBe("1 284 из 5 000");
    expect(enterprise["Запуски агентов"]).toBe("8 из 200");
    expect(enterprise["Источники"]).toBe("0,6 из 50 ГБ");
  });

  it("отдаёт самую длинную долю токенов самому занятому агенту", () => {
    const agents = profileStatistics("days").agents;
    const busiest = agents.reduce((best, agent) =>
      agent.percent > best.percent ? agent : best
    );

    expect(agents).toHaveLength(5);
    expect(busiest.percent).toBe(100);
    expect(profileStatistics("days").totalLabel).toMatch(/за 30 дней$/);
    expect(profileStatistics("days").kpis.map((kpi) => kpi.label)).toContain(
      "Запуски агентов"
    );
    expect(
      profileStatistics("days").runFacts.map((fact) => fact.label)
    ).toEqual(["Среднее время", "Токенов на запуск", "Запусков в день"]);
    expect(profileActivity().summary).toMatch(/за год$/);
    expect(renewalLabel("free")).toBe("Лимиты обновятся 1 декабря");
    expect(renewalLabel("plus")).toBe(
      "Следующее списание 3 декабря · 990 ₽ в месяц"
    );
    expect(renewalLabel("enterprise")).toBe("Договор с организацией");
  });
});
