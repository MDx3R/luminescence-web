import { describe, expect, it } from "vitest";

import {
  INITIAL_TARIFF,
  chooseTariff,
  closeTariffPopup,
  openTariffPopup,
  planCards,
} from "@/features/profile/tariff";

describe("окно тарифов", () => {
  it("показывает Free, Базовый, Профессиональный и Teams", () => {
    const cards = planCards();
    expect(cards.map((card) => card.name)).toEqual([
      "Free",
      "Базовый",
      "Профессиональный",
      "Teams",
    ]);
    expect(cards.map((card) => card.mark)).toEqual([null, "Plus", "Pro", null]);
    expect(cards.map((card) => card.price)).toEqual([
      "0 ₽",
      "990 ₽/мес",
      "1 990 ₽/мес",
      "20–100 тыс. ₽/мес",
    ]);
    expect(cards.map((card) => card.caption)).toEqual([
      "Базовый функционал с ограничениями",
      "Полный доступ для одного пользователя",
      "Расширенные лимиты и ассистенты",
      "Вузы и организации, развёртывание в контуре",
    ]);
    expect(cards.map((card) => card.pink)).toEqual([false, false, false, true]);
    expect(cards.map((card) => card.name).join(" ")).not.toMatch(
      /Бизнес|Команда|Корпоративный/
    );
  });

  it("открывается и выбирает тариф локально, без шага оплаты", () => {
    const opened = openTariffPopup(INITIAL_TARIFF);
    expect(opened.open).toBe(true);
    expect(opened.plan).toBe("free");

    const chosen = chooseTariff(opened, "pro");
    expect(chosen.plan).toBe("pro");
    expect(chosen.open).toBe(false);
    expect(chosen).not.toHaveProperty("payFor");

    expect(closeTariffPopup(openTariffPopup(chosen)).open).toBe(false);
  });
});
