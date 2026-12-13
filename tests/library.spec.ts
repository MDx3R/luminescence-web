import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Библиотека агентов", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/library");
    await expect(
      page.getByRole("heading", { name: "Библиотека агентов", level: 1 })
    ).toBeVisible();
  });

  test("кадр совпадает с артбордом AgentLibrary", async ({ page }) => {
    await expect(page).toHaveScreenshot("AgentLibrary.png", {
      animations: "disabled",
    });
  });

  test("поиск, категории, теги и сортировка фильтруют каталог", async ({
    page,
  }) => {
    const search = page.getByRole("searchbox", {
      name: "Поиск агентов в библиотеке",
    });
    await search.fill("несуществующий агент");
    await expect(
      page.getByText("По вашему запросу агенты не нашлись")
    ).toBeVisible();

    await search.fill("");
    await expect(
      page.getByRole("button", { name: /Научный редактор/ })
    ).toBeVisible();

    await page.getByRole("button", { name: /^#текст$/ }).click();
    await expect(
      page.getByRole("button", { name: /Научный редактор/ })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Научный руководитель/ })
    ).toHaveCount(0);

    await page.getByRole("button", { name: /^#текст$/ }).click();
    await page.getByRole("button", { name: "По имени" }).click();
    await expect(
      page.getByRole("button", { name: "По имени" })
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("панель предпросмотра открывается, закрывается по Escape и устанавливает агента", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /Научный редактор/ }).click();
    const dialog = page.getByRole("dialog", { name: "Научный редактор" });
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    await page.getByRole("button", { name: /Научный редактор/ }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Добавить в Мои агенты" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(
      page.getByText("«Научный редактор» добавлен в «Мои агенты»")
    ).toBeVisible();
  });

  test("выборочное обновление агента через AgentUpdateDialog", async ({
    page,
  }) => {
    const updates = page.getByRole("region", {
      name: "Доступные обновления агентов",
    });
    await expect(updates).toBeVisible();
    await updates.getByRole("button", { name: "Обновить" }).click();

    const dialog = page.getByRole("dialog", {
      name: "Обновить «Аналитик литературы»",
    });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText("Память, папки и чаты не изменятся")
    ).toBeVisible();

    await dialog.getByRole("checkbox", { name: /Модель/ }).click();
    await dialog.getByRole("button", { name: "Обновить" }).click();

    await expect(dialog).toHaveCount(0);
    await expect(
      page.getByText(
        "Агент «Аналитик литературы» обновлён · память и папки сохранены"
      )
    ).toBeVisible();
    await expect(updates).toHaveCount(0);
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
