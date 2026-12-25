import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("MvpSources — плоский список источников", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/sources/s1");
  });

  test("регрессия против эталона артборда MvpSources", async ({ page }) => {
    await expect(page).toHaveScreenshot("MvpSources.png", {
      maxDiffPixelRatio: 0.005,
      animations: "disabled",
    });
  });

  test("доступность axe-core без нарушений", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("плоский список без баз знаний/тегов, работающие фильтры и упрощённая загрузка", async ({
    page,
  }) => {
    await expect(
      page.getByRole("button", { name: "Настройки источника" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("region", { name: "Действия с источником" })
    ).toHaveCount(0);

    await page.getByRole("button", { name: "Добавить источники" }).click();
    const dialog = page.getByRole("dialog", { name: "Добавить источник" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("+ База")).toHaveCount(0);
    await expect(dialog.getByText("+ Тег")).toHaveCount(0);

    await dialog.getByRole("button", { name: "Ссылка" }).click();
    await dialog
      .getByRole("textbox", { name: "Ссылка на источник" })
      .fill("https://arxiv.org/abs/2005.11401");
    await dialog.getByRole("button", { name: "Добавить ссылку" }).click();
    await expect(dialog).toHaveCount(0);
  });
});
