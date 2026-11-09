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
  type PlanLine,
} from "@/features/profile/tariff";

const plain = (value: string) => value.replace(/\s/g, " ");

function shown(lines: readonly PlanLine[]): string[] {
  return lines.map((line) =>
    plain(
      line.kind === "shift"
        ? `${line.label} ${line.from} → ${line.to}`
        : line.text
    )
  );
}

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
      price: "990 ₽",
      listPrice: "",
      period: "в месяц",
      action: "link",
      cta: "Перейти на Plus",
    });
    expect(byId.pro).toMatchObject({
      price: "1 990 ₽",
      listPrice: "",
      period: "в месяц",
      highlighted: true,
      action: "primary",
      cta: "Перейти на Pro",
    });
    expect(byId.teams).toMatchObject({
      price: "",
      listPrice: "",
      period: "",
      action: "discuss",
      cta: "Обсудить",
    });
    expect(byId.teams?.price).not.toMatch(/490|участника/);
    expect(byId.free?.linesLabel).toBe("Уже есть");
    expect(shown(byId.free?.lines ?? [])).toEqual([
      "500 сообщений в месяц",
      "10 запусков графов",
      "1 ГБ источников",
      "Агенты из библиотеки",
    ]);
    expect(byId.plus?.linesLabel).toBe("Что изменится");
    expect(shown(byId.plus?.lines ?? [])).toEqual([
      "Сообщения 500 → 2 500",
      "Запуски 10 → 100",
      "Источники 1 ГБ → 10 ГБ",
    ]);
    expect(shown(byId.pro?.lines ?? [])).toEqual([
      "Сообщения 500 → 5 000",
      "Запуски 10 → 200",
      "Источники 1 ГБ → 20 ГБ",
      "Параллельные агенты",
    ]);
    expect(
      byId.pro?.lines.find((line) => line.key === "parallel")
    ).toMatchObject({ kind: "gain" });
    expect(shown(byId.teams?.lines ?? [])).toEqual([
      "Общие папки и источники",
      "Агенты для команды",
      "Управление участниками",
      "Лимиты как у Pro",
    ]);
    expect(shown(byId.plus?.lines ?? []).join(" ")).not.toMatch(
      /Агенты из библиотеки/
    );
    expect(shown(byId.pro?.lines ?? [])).not.toEqual(
      shown(byId.plus?.lines ?? [])
    );
    expect(shown(byId.teams?.lines ?? [])).not.toEqual(
      shown(byId.pro?.lines ?? [])
    );
    for (const card of month) {
      expect(card.lines.length).toBeGreaterThanOrEqual(3);
      expect(card.lines.length).toBeLessThanOrEqual(4);
    }
  });

  it("на чужом плане показывает потерю, а на своём — то, что уже есть", () => {
    const onPlus = planCards("plus", "month");
    const plus = Object.fromEntries(onPlus.map((card) => [card.id, card]));
    expect(plus.plus).toMatchObject({ action: "current", highlighted: false });
    expect(shown(plus.plus?.lines ?? [])).toEqual([
      "2 500 сообщений в месяц",
      "100 запусков графов",
      "10 ГБ источников",
      "Агенты из библиотеки",
    ]);
    expect(plus.pro).toMatchObject({
      highlighted: true,
      action: "primary",
      cta: "Перейти на Pro",
    });
    expect(shown(plus.pro?.lines ?? [])[0]).toBe("Сообщения 2 500 → 5 000");
    expect(plus.free).toMatchObject({ action: "none", cta: "" });
    expect(
      plus.free?.lines.every((line) => line.kind !== "shift" || !line.up)
    ).toBe(true);

    const onPro = planCards("pro", "month");
    const pro = Object.fromEntries(onPro.map((card) => [card.id, card]));
    expect(pro.pro).toMatchObject({ action: "current", highlighted: false });
    expect(shown(pro.plus?.lines ?? [])).toEqual([
      "Сообщения 5 000 → 2 500",
      "Запуски 200 → 100",
      "Источники 20 ГБ → 10 ГБ",
      "Параллельные агенты",
    ]);
    expect(
      pro.plus?.lines.find((line) => line.key === "parallel")
    ).toMatchObject({ kind: "loss" });
    expect(shown(pro.teams?.lines ?? [])).toContain("Лимиты как у Pro");
    expect(pro.teams).toMatchObject({ action: "discuss", price: "" });

    const onTeams = planCards("teams", "month");
    const teams = Object.fromEntries(onTeams.map((card) => [card.id, card]));
    expect(teams.teams).toMatchObject({ action: "current", cta: "" });
    expect(shown(teams.teams?.lines ?? [])).toContain(
      "Папки, агенты и участники"
    );
    expect(shown(teams.pro?.lines ?? []).join(" ")).toMatch(/Общие папки/);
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
    expect(price("plus")).toBe(792);
    expect(price("pro")).toBe(1592);
    expect(plain(year.find((card) => card.id === "plus")?.price ?? "")).toBe(
      "792 ₽"
    );
    expect(
      plain(year.find((card) => card.id === "plus")?.listPrice ?? "")
    ).toBe("990 ₽");
    expect(plain(year.find((card) => card.id === "pro")?.price ?? "")).toBe(
      "1 592 ₽"
    );
    expect(plain(year.find((card) => card.id === "pro")?.listPrice ?? "")).toBe(
      "1 990 ₽"
    );
    expect(year.find((card) => card.id === "teams")).toMatchObject({
      price: "",
      listPrice: "",
    });
    expect(year.find((card) => card.id === "free")?.listPrice).toBe("");
    expect(price("plus")).toBeLessThan(price("pro"));

    const stayed = chooseTariff(opened, "teams");
    expect(stayed.step).toBe("plans");
    expect(stayed.payFor).toBeNull();
    expect(stayed.open).toBe(true);
    expect(stayed.plan).toBe("teams");
    expect(
      planCards(stayed.plan, stayed.billing).find((card) => card.id === "teams")
    ).toMatchObject({ action: "current", price: "", cta: "" });

    const paying = chooseTariff(yearly, "pro");
    expect(paying.step).toBe("pay");
    expect(paying.open).toBe(true);
    expect(paying.plan).toBe("free");
    const plusYear = paymentQuote(planById("plus"), "year");
    expect(plain(plusYear.line)).toBe("Plus · год");
    expect(plain(plusYear.price)).toBe("11 880 ₽");
    expect(plain(plusYear.save ?? "")).toBe("−2 376 ₽");
    expect(plain(plusYear.total)).toBe("9 504 ₽");
    const quote = paymentQuote(planById("pro"), paying.billing);
    expect(plain(quote.line)).toBe("Pro · год");
    expect(plain(quote.price)).toBe("23 880 ₽");
    expect(plain(quote.save ?? "")).toBe("−4 776 ₽");
    expect(plain(quote.total)).toBe("19 104 ₽");
    expect(plain(quote.price)).not.toBe("11 880 ₽");
    expect(plain(quote.total)).not.toBe("9 504 ₽");

    const confirmed = confirmTariff(paying);
    expect(confirmed.plan).toBe("pro");
    expect(confirmed.open).toBe(false);
    expect(confirmed.step).toBe("plans");

    expect(closeTariffPopup(openTariffPopup(confirmed)).open).toBe(false);
  });
});
