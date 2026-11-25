import { mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const artboards = {
  mine: path.resolve(
    process.cwd(),
    "../luminescence-design/project/MyAgents.dc.html"
  ),
  folder: path.resolve(
    process.cwd(),
    "../luminescence-design/project/Agents.dc.html"
  ),
  publish: path.resolve(
    process.cwd(),
    "../luminescence-design/project/AgentPublish.dc.html"
  ),
} as const;

async function shot(page: Page, name: string) {
  const dir = path.resolve(process.cwd(), "test-results/agents");
  mkdirSync(dir, { recursive: true });
  await page.screenshot({
    path: path.join(dir, `${name}.png`),
    animations: "disabled",
  });
}

test.describe("Агенты", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/agents");
  });

  test("кадр моих агентов снимается рядом с артбордом", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Мои агенты" })
    ).toBeVisible();
    await shot(page, "my-agents-live");
    const artboard = await page.context().newPage();
    await artboard.setViewportSize({ width: 1440, height: 900 });
    await artboard.goto(pathToFileURL(artboards.mine).href);
    await shot(artboard, "my-agents-artboard");
    await artboard.close();
  });

  test("папки на этом адресе открывают агента папки", async ({ page }) => {
    await page.getByRole("button", { name: "Папки и чаты" }).click();
    await expect(page).toHaveURL(/\/agents$/);
    await expect(
      page.getByRole("heading", { name: "Аналитик литературы" })
    ).toBeVisible();
    await shot(page, "agents-live");
  });

  test("опубликовать открывает окно и Escape его закрывает", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Папки и чаты" }).click();
    await page.getByRole("button", { name: "Опубликовать" }).click();
    const dialog = page.getByRole("dialog", { name: "Публикация агента" });
    await expect(dialog).toBeVisible();
    await shot(page, "agent-publish-live");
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

void artboards;
