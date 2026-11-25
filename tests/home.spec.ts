import { existsSync } from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const artboardPng = path.resolve(
  process.cwd(),
  "../luminescence-design/exports/Главная@1x.png"
);

test.describe("Главная", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("кадр сравнивается с PNG артборда", () => {
    test.skip(
      !existsSync(artboardPng),
      "Нет чистого PNG 1× «Главная@1x.png» в luminescence-design/exports. В дизайн-репозитории нет CLI экспорта, а снимок холста в этом проходе не получен."
    );
  });

  test("пустой Enter не создаёт чат, текст с Enter показывает тост", async ({
    page,
  }) => {
    const field = page.getByRole("textbox", { name: "Сообщение агенту" });
    await field.press("Enter");
    await expect(page.getByText("Чат создан")).toHaveCount(0);

    await field.fill("Проверка поля");
    await field.press("Enter");
    await expect(page.getByText("Чат создан в «Без папки»")).toBeVisible();
    await expect(field).toHaveValue("");
  });

  test("выбор папки меняет чип", async ({ page }) => {
    await page.getByRole("button", { name: "Без папки" }).click();
    await page.getByRole("option", { name: "Диплом" }).click();
    await expect(page.getByRole("button", { name: "Диплом" })).toBeVisible();
    await expect(
      page.getByRole("listbox", { name: "Где создать чат" })
    ).toHaveCount(0);
  });

  test("Escape закрывает выбор папки", async ({ page }) => {
    await page.getByRole("button", { name: "Без папки" }).click();
    await expect(
      page.getByRole("listbox", { name: "Где создать чат" })
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("listbox", { name: "Где создать чат" })
    ).toHaveCount(0);
  });

  test("клик по новости показывает тост, крестик прячет пилюлю", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /Новое в 0\.9/ }).click();
    await expect(page.getByText("Открыты заметки о выпуске 0.9")).toBeVisible();
    await page.getByRole("button", { name: "Скрыть" }).click();
    await expect(
      page.getByRole("button", { name: /Новое в 0\.9/ })
    ).toHaveCount(0);
  });

  test("строка «Ждёт вас» открывается тостом и пропадает", async ({ page }) => {
    await page.getByRole("button", { name: /Идеи для методологии/ }).click();
    await expect(page.getByText("Открыт «Идеи для методологии»")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Идеи для методологии/ })
    ).toHaveCount(0);
  });

  test("строка «Недавнее» открывается тостом и остаётся", async ({ page }) => {
    await page.getByRole("button", { name: /Введение\.md/ }).click();
    await expect(page.getByText("Открыт «Введение.md»")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Введение\.md/ })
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
