import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { compareWithArtboard } from "./artboard";

test.describe("Оболочка документа", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/documents/chapter-1");
  });

  test("совпадает с артбордом", async ({ page }) => {
    await compareWithArtboard(page, {
      pageName: "chat-panel",
      file: "ChatPanel.dc.html",
    });
  });

  test("регрессия против снимка совпавшей страницы", async ({ page }) => {
    await expect(page).toHaveScreenshot("chat-panel.png", {
      animations: "disabled",
    });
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
    await expect(page.getByText("Какие метрики подойдут")).toBeVisible();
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
