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
  it("открывается, переключает годовую оплату и выбирает Pro локально", () => {
    const opened = openTariffPopup(INITIAL_TARIFF);
    expect(opened.open).toBe(true);
    expect(opened.step).toBe("plans");
    expect(
      planCards(opened.plan, opened.billing).find((card) => card.id === "pro")
    ).toMatchObject({
      price: "990 ₽",
      highlighted: true,
      action: "primary",
    });

    const yearly = switchBilling(opened, "year");
    expect(
      planCards(yearly.plan, yearly.billing).find((card) => card.id === "pro")
        ?.price
    ).toBe("790 ₽");

    const paying = chooseTariff(yearly, "pro");
    expect(paying.step).toBe("pay");
    const quote = paymentQuote(planById("pro"), paying.billing);
    expect(plain(quote.total)).toBe("9 480 ₽");
    expect(plain(quote.save ?? "")).toBe("−2 400 ₽");

    const confirmed = confirmTariff(paying);
    expect(confirmed.plan).toBe("pro");
    expect(confirmed.open).toBe(false);

    expect(closeTariffPopup(openTariffPopup(confirmed)).open).toBe(false);
  });

  it("ставит Бизнес между Pro и Командой", () => {
    const month = planCards("free", "month");
    expect(month.map((card) => card.name)).toEqual([
      "Free",
      "Pro",
      "Бизнес",
      "Команда",
    ]);
    const byId = Object.fromEntries(month.map((card) => [card.id, card]));
    expect(plain(byId.business?.price ?? "")).toBe("1 240 ₽");
    expect(byId.business?.period).toBe("в месяц");
    expect(byId.business?.action).toBe("link");
    expect(byId.pro?.highlighted).toBe(true);
    expect(byId.business?.features).not.toEqual(byId.pro?.features);
    expect(byId.business?.features).not.toEqual(byId.team?.features);

    const year = planCards("free", "year");
    const price = (id: string) =>
      Number(
        plain(year.find((card) => card.id === id)?.price ?? "").replace(
          /\D/g,
          ""
        )
      );
    expect(price("pro")).toBeLessThan(price("business"));
    expect(price("business")).toBeLessThan(price("team"));
  });
});
