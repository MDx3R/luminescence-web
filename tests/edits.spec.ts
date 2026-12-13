import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "@/shared/config/routes";

test.describe("Правки агента (Edits)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${routes.document("chapter-1")}?mode=edits`);
  });

  test("совпадает с артбордом Edits 1440×900", async ({ page }) => {
    await expect(page).toHaveScreenshot("Edits.png", {
      animations: "disabled",
    });
  });

  test("геометрия и структура Edits: сайдбар 280px, панель 380px, инлайн del/ins внутри .doc-page, 1 из 4 и 2 файла", async ({
    page,
  }) => {
    const sidebar = page.locator("aside").first();
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox?.width).toBeCloseTo(280, 0);

    const chatPanel = page.getByRole("complementary", { name: "Чат папки" });
    await expect(chatPanel).toBeVisible();
    const panelBox = await chatPanel.boundingBox();
    expect(panelBox?.width).toBeCloseTo(380, 0);

    await expect(
      page.getByRole("button", { name: "Визуальный режим" })
    ).toBeVisible();
    await expect(
      page.getByRole("tablist", { name: "Вкладки правой панели" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("region", { name: "Предложенные правки агента" })
    ).toHaveCount(0);

    // Правки встроены прямо в прозу .doc-page (абзацы, список, ячейка таблицы).
    const docPage = page.locator(".doc-page");
    await expect(docPage.locator("del")).toHaveCount(4);
    await expect(docPage.locator("ins")).toHaveCount(4);

    // Островок разбора показывает ведущего агента и 1 из 4, а полоса в композере — «2 файла».
    const island = page.getByRole("toolbar", { name: "Разбор правок" });
    await expect(island.getByText("Научный руководитель")).toBeVisible();
    await expect(island.getByText("1 из 4")).toBeVisible();

    const banner = page.getByRole("region", {
      name: "Сводка правок по файлам",
    });
    await expect(banner.getByText("2 файла")).toBeVisible();
  });

  test("ReviewIsland: навигация, скрытие пометок и «Принять в файле» / «Отклонить в файле»", async ({
    page,
  }) => {
    const island = page.getByRole("toolbar", { name: "Разбор правок" });
    await expect(island.getByText("1 из 4")).toBeVisible();

    await island.getByRole("button", { name: "Следующая правка" }).click();
    await expect(island.getByText("2 из 4")).toBeVisible();

    const docPage = page.locator(".doc-page");
    await expect(docPage.locator("del").first()).toBeVisible();
    await island.getByRole("button", { name: "Показать без пометок" }).click();
    await expect(docPage.locator("del")).toHaveCount(0);
    await island.getByRole("button", { name: "Показать с пометками" }).click();
    await expect(docPage.locator("del").first()).toBeVisible();

    await island.getByRole("button", { name: "Принять в файле" }).click();
    await expect(page.getByText("Правки в файле приняты")).toBeVisible();
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(island.getByText("2 из 4")).toBeVisible();

    await island.getByRole("button", { name: "Отклонить в файле" }).click();
    await expect(page.getByText("Правки в файле отклонены")).toBeVisible();
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(island.getByText("2 из 4")).toBeVisible();
  });

  test("сводка по всем файлам: «Принять все» и «Отклонить» с Undo-тостом", async ({
    page,
  }) => {
    const banner = page.getByRole("region", {
      name: "Сводка правок по файлам",
    });
    await expect(banner).toBeVisible();

    await banner.getByRole("button", { name: /2 файла/ }).click();
    await expect(banner.getByRole("button", { name: /Глава 1/ })).toBeVisible();

    await banner.getByRole("button", { name: "Принять все" }).click();
    await expect(page.getByText("Все правки в файлах приняты")).toBeVisible();
    await expect(banner).toHaveCount(0);

    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(banner).toBeVisible();

    await banner.getByRole("button", { name: "Отклонить" }).click();
    await expect(page.getByText("Все правки в файлах отклонены")).toBeVisible();
    await expect(banner).toHaveCount(0);

    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(banner).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
