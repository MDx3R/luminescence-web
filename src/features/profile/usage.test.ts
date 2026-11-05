import { describe, expect, it } from "vitest";

import { profileStatistics } from "@/features/profile/statistics";
import { profileUsage } from "@/features/profile/usage";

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
