import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Агенты", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/agents");
  });

  test("регрессия против эталона артборда MyAgents", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Мои агенты" })
    ).toBeVisible();
    await expect(page).toHaveScreenshot("MyAgents.png", {
      animations: "disabled",
    });
  });

  test("папки на этом адресе открывают агента папки", async ({ page }) => {
    await page.getByRole("button", { name: "Папки и чаты" }).click();
    await expect(page).toHaveURL(/\/agents$/);
    await expect(
      page.getByRole("heading", { name: "Аналитик литературы" })
    ).toBeVisible();
    await expect(page).toHaveScreenshot("Agents.png", {
      animations: "disabled",
    });
  });

  test("опубликовать открывает окно и Escape его закрывает", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Папки и чаты" }).click();
    await page.getByRole("button", { name: "Опубликовать" }).click();
    const dialog = page.getByRole("dialog", { name: "Публикация агента" });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveScreenshot("AgentPublish.png", {
      animations: "disabled",
    });
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("возврат в мои агенты остаётся на /agents", async ({ page }) => {
    await page.getByRole("button", { name: "Папки и чаты" }).click();
    await page.getByRole("button", { name: "Мои агенты" }).click();
    await expect(page).toHaveURL(/\/agents$/);
    await expect(
      page.getByRole("heading", { name: "Мои агенты" })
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
