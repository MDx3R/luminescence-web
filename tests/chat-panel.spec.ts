import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "@/shared/config/routes";

test.describe("Оболочка документа", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.document("chapter-1"));
  });

  test("регрессия против эталона артборда ChatPanel", async ({ page }) => {
    await expect(page).toHaveScreenshot("ChatPanel.png", {
      animations: "disabled",
    });
  });

  test("статус-пилюля папки Island открывает диалог «Настройки папки»", async ({
    page,
  }) => {
    const banner = page.getByRole("region", {
      name: "Сводка правок по файлам",
    });
    await banner.getByRole("button", { name: "Принять все" }).click();

    const island = page.getByRole("toolbar", {
      name: "Контекст папки «ML-курсовая»",
    });
    await expect(island).toBeVisible();
    await island.getByRole("button", { name: /ML-курсовая/ }).click();

    await expect(
      page.getByRole("dialog", { name: /Настройки папки/ })
    ).toBeVisible();
  });

  test("компактный чат папки: пустой Enter не шлёт, текст с Enter добавляется в ленту", async ({
    page,
  }) => {
    const field = page.getByRole("textbox", { name: "Сообщение в чат папки" });
    await field.press("Enter");
    await expect(page.getByText("Уточни вывод по Recall@k")).toHaveCount(0);

    await field.fill("Уточни вывод по Recall@k");
    await field.press("Enter");
    await expect(
      page.getByText("Уточни вывод по Recall@k", { exact: true })
    ).toBeVisible();
    await expect(field).toHaveValue("");
  });

  test("оглавление (TOC) и меню экспорта документа", async ({ page }) => {
    await page.getByRole("button", { name: "Оглавление" }).click();
    const toc = page.getByRole("menu", { name: "Оглавление документа" });
    await expect(toc).toBeVisible();
    await expect(
      toc.getByRole("menuitem", { name: /1\.1 Генерация с извлечением/ })
    ).toBeVisible();
    await toc
      .getByRole("menuitem", { name: /1\.2 Применение в высшем образовании/ })
      .click();
    await expect(toc).toHaveCount(0);

    await page.getByRole("button", { name: "Ещё" }).click();
    await expect(
      page.getByRole("menuitem", { name: /Markdown · \.md/ })
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: /Текст · \.txt/ })
    ).toBeVisible();
    await page.getByRole("menuitem", { name: /Markdown · \.md/ }).click();
    await expect(page.getByText(/Экспортировано:/)).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
