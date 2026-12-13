import { describe, expect, it } from "vitest";

import {
  INITIAL_TARIFF,
  backToPlans,
  chooseTariff,
  closeTariffPopup,
  confirmTariff,
  createPaymentRecord,
  isPaidPlan,
  openTariffPopup,
  paymentQuote,
  planById,
  planCards,
  planPrice,
  switchBilling,
  yearlyMonthlyPrice,
} from "@/entities/account/model/tariff";
import { getNow } from "@/shared/lib/clock";

describe("account tariff model", () => {
  it("applies a 20% discount to yearly monthly prices", () => {
    expect(yearlyMonthlyPrice(990)).toBe(792);
    expect(yearlyMonthlyPrice(1990)).toBe(1592);
    expect(planPrice(planById("plus"), "year")).toBe("792 ₽");
    expect(planPrice(planById("free"), "month")).toBe("0 ₽");
    expect(planPrice(planById("enterprise"), "month")).toBe("");
  });

  it("builds plan cards with agent runs wording and comparison lines", () => {
    const cards = planCards("free", "year");
    const free = cards.find((card) => card.id === "free");
    const pro = cards.find((card) => card.id === "pro");
    const enterprise = cards.find((card) => card.id === "enterprise");

    expect(free?.yours).toBe(true);
    expect(free?.lines).toContain("10 запусков агентов");
    expect(pro?.highlighted).toBe(true);
    expect(pro?.listPrice).toBe("1 990 ₽");
    expect(pro?.price).toBe("1 592 ₽");
    expect(pro?.lines).toContain("Параллельные агенты");
    expect(enterprise?.action).toBe("lead");
    expect(enterprise?.cta).toBe("Оставить заявку");
  });

  it("computes payment quote and creates a payment record", () => {
    const quote = paymentQuote(planById("pro"), "year");
    expect(quote).toEqual({
      line: "Pro · год",
      price: "23 880 ₽",
      save: "−4 776 ₽",
      total: "19 104 ₽",
      totalAmount: 19104,
    });

    const record = createPaymentRecord("pro", "year", getNow(), "pay-1");
    expect(record).toEqual({
      id: "pay-1",
      plan: "pro",
      planName: "Pro",
      billing: "year",
      amount: 19104,
      amountLabel: "19 104 ₽",
      paidAt: getNow(),
      status: "paid",
    });
  });

  it("transitions tariff popup state through plans, payment, back and confirm", () => {
    const opened = openTariffPopup(INITIAL_TARIFF);
    expect(opened.open).toBe(true);
    expect(opened.step).toBe("plans");

    const yearly = switchBilling(opened, "year");
    expect(yearly.billing).toBe("year");

    // Enterprise не открывает оплату.
    expect(chooseTariff(yearly, "enterprise")).toEqual(yearly);

    const paying = chooseTariff(yearly, "pro");
    expect(paying.step).toBe("pay");
    expect(paying.payFor).toBe("pro");

    const back = backToPlans(paying);
    expect(back.step).toBe("plans");
    expect(back.payFor).toBeNull();

    const confirmed = confirmTariff(paying);
    expect(confirmed.plan).toBe("pro");
    expect(confirmed.state.open).toBe(false);
    expect(confirmed.state.payFor).toBeNull();

    const closed = closeTariffPopup(paying);
    expect(closed.open).toBe(false);
    expect(closed.payFor).toBeNull();
  });

  it("distinguishes paid personal plans from free and enterprise", () => {
    expect(isPaidPlan("free")).toBe(false);
    expect(isPaidPlan("plus")).toBe(true);
    expect(isPaidPlan("pro")).toBe(true);
    expect(isPaidPlan("enterprise")).toBe(false);
  });
});
