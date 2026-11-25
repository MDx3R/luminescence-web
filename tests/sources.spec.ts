import { mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function shot(page: Page, name: string) {
  const dir = path.resolve(process.cwd(), "test-results/sources");
  mkdirSync(dir, { recursive: true });
  await page.screenshot({
    path: path.join(dir, `${name}.png`),
    animations: "disabled",
  });
}

test.describe("Источники", () => {
  test("колонка зон открывается на документе", async ({ page }) => {
    await page.goto("/documents/chapter-1");
    await page.getByRole("button", { name: "Источники", exact: true }).click();
    const column = page.getByRole("complementary", { name: "Источники" });
    await expect(
      column.getByRole("heading", { name: "Источники" })
    ).toBeVisible();
    await expect(
      column.getByRole("button", { name: "Базы знаний" })
    ).toBeVisible();
    await column.getByRole("button", { name: "Базы знаний" }).click();
    await expect(
      column.getByRole("button", { name: "Курсовая по RAG" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Глава 1. Обзор литературы" })
    ).toBeVisible();
    await shot(page, "sources-live");
    const artboard = await page.context().newPage();
    await artboard.setViewportSize({ width: 1440, height: 900 });
    await artboard.goto(
      pathToFileURL(
        path.resolve(
          process.cwd(),
          "../luminescence-design/project/Sources.dc.html"
        )
      ).href
    );
    await shot(artboard, "sources-artboard");
    await artboard.close();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    await page.goto("/documents/chapter-1");
    await page.getByRole("button", { name: "Источники", exact: true }).click();
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) =>
        violation.impact === "critical" || violation.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
