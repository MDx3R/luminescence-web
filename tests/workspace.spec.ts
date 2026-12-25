import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("MvpWorkspace — 3-колоночное рабочее пространство папки", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/documents/chapter-1");
  });

  test("регрессия против эталона артборда MvpWorkspace", async ({ page }) => {
    await expect(page).toHaveScreenshot("MvpWorkspace.png", {
      maxDiffPixelRatio: 0.005,
      animations: "disabled",
    });
  });

  test("доступность axe-core без нарушений", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("клик по папке в островке открывает MvpFolder, делегированное сообщение сворачивается", async ({
    page,
  }) => {
    await expect(
      page.getByRole("button", { name: "Участники чата" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Голосовой ввод" })
    ).toHaveCount(0);

    await page
      .getByLabel(/Контекст папки/)
      .getByRole("button", { name: /ML-курсовая/ })
      .click();
    await expect(page).toHaveURL(/\/folders\/ml-coursework$/);
  });
});
