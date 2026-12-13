import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "@/shared/config/routes";

test.describe("Оболочка документа (ChatPanel)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.document("chapter-1"));
  });

  test("регрессия против эталона артборда ChatPanel", async ({ page }) => {
    await expect(page).toHaveScreenshot("ChatPanel.png", {
      animations: "disabled",
    });
  });

  test("геометрия и структура ChatPanel: сайдбар 280px, панель 380px, SegmentedControl, без вкладок Чат/Агенты", async ({
    page,
  }) => {
    const sidebar = page.locator("aside").first();
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox?.width).toBeCloseTo(280, 0);

    const chatPanel = page.getByRole("complementary", { name: "Чат папки" });
    await expect(chatPanel).toBeVisible();
    const panelBox = await chatPanel.boundingBox();
    expect(panelBox?.width).toBeCloseTo(380, 0);

    // В шапке есть SegmentedControl «Вид», но нет выдуманной кнопки «Агенты папки».
    await expect(
      page.getByRole("button", { name: "Визуальный режим" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Исходный Markdown" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Агенты папки" })
    ).toHaveCount(0);

    // В правой панели нет вкладок «Чат» / «Агенты» и нет оторванного списка правок.
    await expect(
      page.getByRole("tablist", { name: "Вкладки правой панели" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("region", { name: "Предложенные правки агента" })
    ).toHaveCount(0);

    // Внизу отображается островок папки (не ReviewIsland).
    const island = page.getByRole("toolbar", {
      name: "Контекст папки «ML-курсовая»",
    });
    await expect(island).toBeVisible();
  });

  test("статус-пилюля папки Island открывает диалог «Настройки папки»", async ({
    page,
  }) => {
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

  test("оглавление (TOC) и меню экспорта документа в островке папки", async ({
    page,
  }) => {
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

    await page.getByRole("button", { name: "Экспорт документа" }).click();
    await expect(
      page.getByRole("menuitem", { name: /Markdown/ })
    ).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /PDF/ })).toBeVisible();
    await page.getByRole("menuitem", { name: /Markdown/ }).click();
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
