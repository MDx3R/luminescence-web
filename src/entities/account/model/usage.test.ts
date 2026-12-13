import { describe, expect, it } from "vitest";

import {
  profileUsage,
  renewalLabel,
  subscriptionAction,
} from "@/entities/account/model/usage";

describe("account usage model", () => {
  it("marks Free messages meter as warning when usage reaches 90%", () => {
    const meters = profileUsage("free");
    expect(meters).toEqual([
      {
        label: "Сообщения",
        value: "462 из 500",
        percent: 92,
        tone: "warning",
      },
      {
        label: "Запуски агентов",
        value: "8 из 10",
        percent: 80,
        tone: "accent",
      },
      {
        label: "Источники",
        value: "0,6 из 1 ГБ",
        percent: 60,
        tone: "accent",
      },
    ]);
  });

  it("returns higher limits and renewal label for paid plans", () => {
    const proMeters = profileUsage("pro");
    expect(proMeters[0]).toEqual({
      label: "Сообщения",
      value: "1 284 из 5 000",
      percent: 26,
      tone: "accent",
    });

    expect(renewalLabel("free")).toBe("Лимиты обновятся 1 декабря");
    expect(renewalLabel("pro")).toBe(
      "Следующее списание 3 декабря · 1 990 ₽ в месяц"
    );
    expect(renewalLabel("enterprise")).toBe("Договор с организацией");
  });

  it("switches subscription CTA between Free and paid plans", () => {
    expect(subscriptionAction("free")).toEqual({
      label: "Улучшить тариф",
      tone: "primary",
    });
    expect(subscriptionAction("plus")).toEqual({
      label: "Управлять подпиской",
      tone: "line",
    });
  });
});
