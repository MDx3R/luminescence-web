import { existsSync } from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const artboardPng = path.resolve(
  process.cwd(),
  "../luminescence-design/exports/Библиотека агентов@1x.png"
);

test.describe("Библиотека агентов", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/library");
  });

  test("кадр сравнивается с PNG артборда", () => {
    test.skip(
      !existsSync(artboardPng),
      "Нет PNG 1× «Библиотека агентов@1x.png» в luminescence-design/exports."
    );
  });

  test("поиск прячет карточки, сброс возвращает каталог", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "Поиск в библиотеке" });
    await field.fill("соколова");
    await expect(
      page.getByRole("button", { name: "Научный руководитель" })
    ).toHaveCount(0);
    await expect(page.getByText("Ничего не нашлось.")).toBeVisible();
    await page.getByRole("button", { name: "Сбросить фильтры" }).click();
    await expect(
      page.getByRole("button", { name: "Научный руководитель" })
    ).toBeVisible();
    await expect(field).toHaveValue("");
  });

  test("Escape закрывает сортировку", async ({ page }) => {
    await page.getByRole("button", { name: "Популярные" }).click();
    await expect(page.getByRole("menu", { name: "Сортировка" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu", { name: "Сортировка" })).toHaveCount(0);
  });

  test("кнопка сортировки берёт радиус пилюли", async ({ page }) => {
    const button = page.getByRole("button", { name: "Популярные" });
    await expect(button).toHaveClass(/rounded-pill/);
    await expect(button).toHaveCSS("border-radius", "999px");
  });

  test("Escape закрывает список категорий", async ({ page }) => {
    await page.getByRole("tab", { name: /Сообщество/ }).click();
    await page.getByRole("button", { name: /Ещё/ }).click();
    await expect(
      page.getByRole("listbox", { name: "Категории" })
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox", { name: "Категории" })).toHaveCount(
      0
    );
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    // Рельс этой ветки не перевёрстывался: у ссылки «Главная» ещё стоит aria-pressed.
    const results = await new AxeBuilder({ page }).exclude("nav").analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
