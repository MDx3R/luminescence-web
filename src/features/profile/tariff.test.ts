import { describe, expect, it } from "vitest";

import {
  INITIAL_TARIFF,
  chooseTariff,
  closeTariffPopup,
  confirmTariff,
  openTariffPopup,
  paymentQuote,
  planById,
  planCards,
  switchBilling,
} from "@/features/profile/tariff";

const plain = (value: string) => value.replace(/\s/g, " ");

describe("окно тарифов", () => {
  it("показывает Free, Plus, Pro и Teams в регистре макета", () => {
    const month = planCards("free", "month");
    expect(month.map((card) => card.name)).toEqual([
      "Free",
      "Plus",
      "Pro",
      "Teams",
    ]);
    expect(month.map((card) => card.name).join(" ")).not.toMatch(
      /Бизнес|Команда|Базовый|Профессиональный|Корпоративный/
    );

    const byId = Object.fromEntries(month.map((card) => [card.id, card]));
    expect(byId.free).toMatchObject({
      price: "0 ₽",
      period: "навсегда",
      action: "current",
      highlighted: false,
    });
    expect(byId.plus).toMatchObject({
      price: "500 ₽",
      period: "в месяц",
      action: "link",
      cta: "Перейти на Plus",
    });
    expect(byId.pro).toMatchObject({
      price: "990 ₽",
      period: "в месяц",
      highlighted: true,
      action: "primary",
      cta: "Перейти на Pro",
    });
    expect(byId.teams).toMatchObject({
      price: "1 490 ₽",
      period: "за участника",
      action: "link",
      cta: "Перейти на Teams",
    });
    expect(byId.pro?.features).toEqual([
      "5 000 сообщений в месяц",
      "200 запусков графов",
      "20 ГБ источников",
      "Параллельные агенты",
    ]);
    expect(byId.teams?.features[0]).toBe("Всё из Pro");
    expect(byId.plus?.features).not.toEqual(byId.pro?.features);
    expect(byId.teams?.features).not.toEqual(byId.pro?.features);
  });

  it("открывается на месте, считает год и выбирает Pro локально", () => {
    const opened = openTariffPopup(INITIAL_TARIFF);
    expect(opened.open).toBe(true);
    expect(opened.step).toBe("plans");
    expect(opened.plan).toBe("free");

    const yearly = switchBilling(opened, "year");
    const year = planCards(yearly.plan, yearly.billing);
    const price = (id: string) =>
      Number(
        plain(year.find((card) => card.id === id)?.price ?? "").replace(
          /\D/g,
          ""
        )
      );
    expect(price("plus")).toBe(400);
    expect(price("pro")).toBe(790);
    expect(price("teams")).toBe(1190);
    expect(price("plus")).toBeLessThan(price("pro"));
    expect(price("pro")).toBeLessThan(price("teams"));

    const paying = chooseTariff(yearly, "pro");
    expect(paying.step).toBe("pay");
    expect(paying.open).toBe(true);
    const quote = paymentQuote(planById("pro"), paying.billing);
    expect(plain(quote.line)).toBe("Pro · год");
    expect(plain(quote.price)).toBe("11 880 ₽");
    expect(plain(quote.save ?? "")).toBe("−2 400 ₽");
    expect(plain(quote.total)).toBe("9 480 ₽");

    const confirmed = confirmTariff(paying);
    expect(confirmed.plan).toBe("pro");
    expect(confirmed.open).toBe(false);
    expect(confirmed.step).toBe("plans");

    expect(closeTariffPopup(openTariffPopup(confirmed)).open).toBe(false);
  });
});
