import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("MvpFolder — обзор папки", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/folders/ml-coursework");
  });

  test("регрессия против эталона артборда MvpFolder", async ({ page }) => {
    await expect(page).toHaveScreenshot("MvpFolder.png", {
      maxDiffPixelRatio: 0.005,
      animations: "disabled",
    });
  });

  test("доступность axe-core без нарушений", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("аккордеоны панели «Содержимое папки» и создание чата", async ({
    page,
  }) => {
    const panel = page.getByLabel("Содержимое папки");
    await expect(panel).toBeVisible();
    await expect(panel.getByText("По умолч.")).toBeVisible();

    const moreSources = panel.getByRole("button", { name: /Показать ещё/ });
    await expect(moreSources.first()).toBeVisible();
    await moreSources.first().click();
    await expect(panel.getByRole("button", { name: "Свернуть" })).toBeVisible();

    const input = page.getByLabel(/Новый чат в папке/);
    await input.fill("План третьей главы");
    await page.getByRole("button", { name: "Отправить" }).click();
    await expect(page).toHaveURL(/\/chats\/chat-folder-/);
  });
});
