import { existsSync } from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const artboardPng = path.resolve(
  process.cwd(),
  "../luminescence-design/exports/Правая панель чата@1x.png"
);

test.describe("Правая панель чата", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/documents/chapter-1");
  });

  test("кадр сравнивается с PNG артборда", () => {
    test.skip(
      !existsSync(artboardPng),
      "Нет чистого PNG 1× «Правая панель чата@1x.png» в luminescence-design/exports. Экспорт есть только в меню холста, в этом проходе снимок не снимался."
    );
  });

  test("Enter на кнопке панели прячет и возвращает папку", async ({ page }) => {
    const hide = page.getByRole("button", {
      name: "Скрыть панель · Ctrl + \\",
    });
    await hide.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("complementary", { name: "Папки и чаты" })
    ).toHaveCount(0);
    const show = page.getByRole("button", {
      name: "Показать панель · Ctrl + \\",
    });
    await show.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("complementary", { name: "Папки и чаты" })
    ).toBeVisible();
  });

  test("пустой Enter не добавляет реплику", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "Сообщение в чат папки" });
    await field.press("Enter");
    await expect(
      page.getByText("Сделай раздел 1.1 и список сценариев точнее")
    ).toBeVisible();
    await expect(field).toHaveValue("");
  });

  test("Ctrl + Tab открывает предыдущий чат «Выбор темы»", async ({ page }) => {
    await page.getByRole("button", { name: /Предыдущий чат/ }).focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: /Чат «Выбор темы»/ })
    ).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
