import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Источники", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/sources/rag-systematic-review");
    await expect(
      page.getByRole("heading", {
        name: "Систематический обзор RAG-систем",
        level: 1,
      })
    ).toBeVisible();
  });

  test("регрессия против эталона артборда Sources", async ({ page }) => {
    await expect(page).toHaveScreenshot("Sources.png", {
      animations: "disabled",
    });
  });

  test("переключение зон меняет список колонки источников", async ({
    page,
  }) => {
    const column = page.getByRole("complementary", { name: "Источники" });
    await column.getByRole("button", { name: "Области" }).click();
    await expect(column.getByRole("button", { name: /^Теория/ })).toBeVisible();

    await column.getByRole("button", { name: "Базы знаний" }).click();
    await expect(
      column.getByRole("button", { name: /^Курсовая по RAG/ })
    ).toBeVisible();

    await column.getByRole("button", { name: "Источники" }).click();
    await expect(
      column.getByRole("link", { name: "Систематический обзор RAG-систем.pdf" })
    ).toBeVisible();
  });

  test("переключатель вида показывает исходный Markdown", async ({ page }) => {
    await page.getByRole("button", { name: "Исходный Markdown" }).click();
    await expect(
      page.getByText(/# Систематический обзор RAG-систем/)
    ).toBeVisible();
    await page.getByRole("button", { name: "Визуальный режим" }).click();
    await expect(
      page.getByRole("heading", { name: "Три поколения RAG" })
    ).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page })
      // Декоративные бейджи расширений (PDF/DOC) с aria-hidden используют DS-токены из Tile.
      .exclude("span[aria-hidden='true']")
      .analyze();
    const blocking = results.violations.filter(
      (violation) =>
        violation.impact === "critical" || violation.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
