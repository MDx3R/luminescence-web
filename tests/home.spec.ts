import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("MvpHome — главная страница", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("регрессия против эталона артборда MvpHome", async ({ page }) => {
    await expect(page).toHaveScreenshot("MvpHome.png", {
      maxDiffPixelRatio: 0.005,
      animations: "disabled",
    });
  });

  test("доступность axe-core без нарушений", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("MVP-рельса, отсутствие не-MVP элементов и навигация по «Недавнему»", async ({
    page,
  }) => {
    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    await expect(rail.getByRole("link", { name: "Главная" })).toBeVisible();
    await expect(
      rail.getByRole("button", { name: "Папки и чаты" })
    ).toBeVisible();
    await expect(
      rail.getByRole("button", { name: "Мои агенты" })
    ).toBeVisible();
    await expect(rail.getByRole("button", { name: "Источники" })).toBeVisible();
    await expect(
      rail.getByRole("link", { name: "Библиотека агентов" })
    ).toHaveCount(0);
    await expect(rail.getByRole("link", { name: "Настройки" })).toHaveCount(0);

    await expect(page.getByRole("button", { name: /Новое в/ })).toHaveCount(0);
    await expect(page.getByLabel("Ждёт вас")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Голосовой ввод" })
    ).toHaveCount(0);

    await page.getByRole("button", { name: "Прикрепить" }).click();
    await page.getByRole("menuitem", { name: /Прикрепить файлы/ }).click();
    await expect(
      page.getByRole("list", { name: "Прикреплённые файлы" })
    ).toBeVisible();

    await page
      .getByRole("region", { name: "Недавнее" })
      .getByRole("button")
      .first()
      .click();
    await expect(page).toHaveURL(/\/chats\//);
  });
});
