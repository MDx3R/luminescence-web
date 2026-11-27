import { describe, expect, it } from "vitest";

import {
  INITIAL_TARIFF,
  backToPlans,
  chooseTariff,
  closeTariffPopup,
  confirmTariff,
  isPaidPlan,
  openTariffPopup,
  paymentQuote,
  planById,
  planCards,
  switchBilling,
} from "@/features/profile/tariff";

const plain = (value: string) => value.replace(/\s/g, " ");

describe("окно тарифов", () => {
  it("показывает Free, Plus, Pro и Enterprise как на артборде", () => {
    const month = planCards("free", "month");
    expect(month.map((card) => card.name)).toEqual([
      "Free",
      "Plus",
      "Pro",
      "Enterprise",
    ]);

    const byId = Object.fromEntries(month.map((card) => [card.id, card]));
    expect(byId.free).toMatchObject({
      price: "0 ₽",
      period: "навсегда",
      yours: true,
      action: "current",
      highlighted: false,
      cta: "",
    });
    expect(byId.free?.lines).toEqual([
      "500 сообщений в месяц",
      "10 запусков графов",
      "1 ГБ источников",
    ]);
    expect(byId.plus).toMatchObject({
      price: "990 ₽",
      listPrice: "",
      period: "в месяц",
      action: "line",
      cta: "Перейти на Plus",
      highlighted: false,
    });
    expect(byId.plus?.lines).toEqual([
      "2 000 сообщений вместо 500",
      "50 запусков вместо 10",
      "5 ГБ вместо 1",
    ]);
    expect(byId.pro).toMatchObject({
      price: "1 990 ₽",
      period: "в месяц",
      highlighted: true,
      action: "primary",
      cta: "Перейти на Pro",
    });
    expect(byId.pro?.lines).toEqual([
      "5 000 сообщений вместо 500",
      "200 запусков вместо 10",
      "20 ГБ вместо 1",
      "Параллельные агенты",
    ]);
    expect(byId.enterprise).toMatchObject({
      price: "",
      period: "Для организаций",
      action: "lead",
      cta: "Оставить заявку",
    });
    expect(byId.enterprise?.lines).toEqual([
      "Общие папки организации",
      "Агенты для команды",
      "Управление участниками",
    ]);
  });

  it("на своём Pro оставляет обводку и сравнивает Plus вниз", () => {
    const cards = Object.fromEntries(
      planCards("pro", "month").map((card) => [card.id, card])
    );
    expect(cards.pro).toMatchObject({
      yours: true,
      action: "current",
      highlighted: true,
      cta: "",
    });
    expect(cards.pro?.lines).toEqual([
      "5 000 сообщений в месяц",
      "200 запусков графов",
      "20 ГБ источников",
      "Параллельные агенты",
    ]);
    expect(cards.plus?.lines).toEqual([
      "2 000 сообщений вместо 5 000",
      "50 запусков вместо 200",
      "5 ГБ вместо 20",
      "Без параллельных агентов",
    ]);
    expect(cards.free).toMatchObject({ action: "none", cta: "" });
    expect(cards.enterprise?.lines).toEqual([
      "Общие папки организации",
      "Агенты для команды",
      "Управление участниками",
    ]);
  });

  it("год даёт −20% и зачёркивает цену месяца, у Enterprise цены нет", () => {
    const year = planCards("free", "year");
    const plus = year.find((card) => card.id === "plus");
    const pro = year.find((card) => card.id === "pro");
    expect(plain(plus?.price ?? "")).toBe("792 ₽");
    expect(plain(plus?.listPrice ?? "")).toBe("990 ₽");
    expect(plain(pro?.price ?? "")).toBe("1 592 ₽");
    expect(plain(pro?.listPrice ?? "")).toBe("1 990 ₽");
    expect(year.find((card) => card.id === "enterprise")).toMatchObject({
      price: "",
      listPrice: "",
    });
    expect(year.find((card) => card.id === "free")?.listPrice).toBe("");
  });

  it("оплата остаётся шагом окна и наружу не уходит", () => {
    const opened = openTariffPopup(INITIAL_TARIFF);
    expect(opened).toMatchObject({ open: true, step: "plans", payFor: null });

    const lead = chooseTariff(opened, "enterprise");
    expect(lead).toEqual(opened);

    const yearly = switchBilling(opened, "year");
    const paying = chooseTariff(yearly, "pro");
    expect(paying).toMatchObject({
      open: true,
      step: "pay",
      payFor: "pro",
      billing: "year",
    });
    const quote = paymentQuote(planById("pro"), paying.billing);
    expect(plain(quote.line)).toBe("Pro · год");
    expect(plain(quote.price)).toBe("23 880 ₽");
    expect(plain(quote.save ?? "")).toBe("−4 776 ₽");
    expect(plain(quote.total)).toBe("19 104 ₽");

    const month = paymentQuote(planById("plus"), "month");
    expect(plain(month.line)).toBe("Plus · месяц");
    expect(month.save).toBeNull();
    expect(plain(month.total)).toBe("990 ₽");

    expect(backToPlans(paying)).toMatchObject({
      step: "plans",
      payFor: null,
      open: true,
    });

    const confirmed = confirmTariff(paying);
    expect(confirmed.plan).toBe("pro");
    expect(confirmed.state).toMatchObject({
      open: false,
      step: "plans",
      payFor: null,
    });
    expect(closeTariffPopup(opened).open).toBe(false);
    expect(isPaidPlan("pro")).toBe(true);
    expect(isPaidPlan("plus")).toBe(true);
    expect(isPaidPlan("free")).toBe(false);
    expect(isPaidPlan("enterprise")).toBe(false);
  });
});
