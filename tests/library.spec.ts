import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Библиотека агентов", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/library");
  });

  test("кадр совпадает с артбордом", async ({ page }) => {
    await expect(page).toHaveScreenshot("AgentLibrary.png", {
      animations: "disabled",
    });
  });

  test("поиск прячет карточки, сброс возвращает каталог", async ({ page }) => {
    await page.getByRole("button", { name: "Библиотека" }).click();
    const field = page.getByRole("textbox", { name: "Поиск в библиотеке" });
    await field.fill("соколова");
    await expect(
      page.getByRole("button", { name: /Научный руководитель/ })
    ).toHaveCount(0);
    await expect(page.getByText("Ничего не нашлось.")).toBeVisible();
    await page.getByRole("button", { name: "Сбросить фильтры" }).click();
    await expect(
      page.getByRole("button", { name: /Научный руководитель/ })
    ).toBeVisible();
    await expect(field).toHaveValue("");
  });

  test("Escape закрывает сортировку", async ({ page }) => {
    await page.getByRole("button", { name: "Библиотека" }).click();
    await page.getByRole("button", { name: "Популярные" }).click();
    await expect(page.getByRole("menu", { name: "Сортировка" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu", { name: "Сортировка" })).toHaveCount(0);
  });

  test("кнопка сортировки берёт радиус пилюли", async ({ page }) => {
    await page.getByRole("button", { name: "Библиотека" }).click();
    const button = page.getByRole("button", { name: "Популярные" });
    await expect(button).toHaveClass(/rounded-pill/);
    await expect(button).toHaveCSS("border-radius", "999px");
  });

  test("Escape закрывает список категорий", async ({ page }) => {
    await page.getByRole("button", { name: "Библиотека" }).click();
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
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
