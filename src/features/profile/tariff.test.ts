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
});
