import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("MvpAgents — мои агенты", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/agents");
  });

  test("регрессия против эталона артборда MvpAgents", async ({ page }) => {
    await expect(page).toHaveScreenshot("MvpAgents.png", {
      maxDiffPixelRatio: 0.005,
      animations: "disabled",
    });
  });

  test("доступность axe-core без нарушений", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("ровно 2 вкладки и отсутствие упоминаний библиотеки/публикации", async ({
    page,
  }) => {
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(2);
    await expect(
      page.getByRole("tab", { name: "Инструкция и модель" })
    ).toBeVisible();
    await expect(page.getByRole("tab", { name: "Знания" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Опубликовать|Библиотека/ })
    ).toHaveCount(0);

    await page.getByRole("tab", { name: "Знания" }).click();
    await expect(page.getByRole("tab", { name: "Знания" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await expect(page.getByText("Базы знаний")).toHaveCount(0);
    await expect(
      page.getByRole("group", { name: "Источники агента" })
    ).toBeVisible();
  });
});
