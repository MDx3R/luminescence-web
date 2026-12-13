import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "@/shared/config/routes";

test.describe("Правки агента", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.document("chapter-1"));
  });

  test("совпадает с артбордом Edits 1440×900", async ({ page }) => {
    await expect(page).toHaveScreenshot("Edits.png", {
      animations: "disabled",
    });
  });

  test("ReviewIsland: навигация, скрытие пометок и «Принять в файле» / «Отклонить в файле»", async ({
    page,
  }) => {
    const island = page.getByRole("toolbar", { name: "Разбор правок" });
    await expect(island.getByText("1 из 3")).toBeVisible();

    await island.getByRole("button", { name: "Следующая правка" }).click();
    await expect(island.getByText("2 из 3")).toBeVisible();

    const editsList = page.getByRole("region", {
      name: "Предложенные правки агента",
    });
    await expect(editsList.locator("del").first()).toBeVisible();
    await island.getByRole("button", { name: "Показать без пометок" }).click();
    await expect(editsList.locator("del")).toHaveCount(0);
    await island.getByRole("button", { name: "Показать с пометками" }).click();
    await expect(editsList.locator("del").first()).toBeVisible();

    await island.getByRole("button", { name: "Принять в файле" }).click();
    await expect(page.getByText("Правки в файле приняты")).toBeVisible();
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(island.getByText("2 из 3")).toBeVisible();

    await island.getByRole("button", { name: "Отклонить в файле" }).click();
    await expect(page.getByText("Правки в файле отклонены")).toBeVisible();
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(island.getByText("2 из 3")).toBeVisible();
  });

  test("сводка по всем файлам: «Принять все» и «Отклонить» с Undo-тостом", async ({
    page,
  }) => {
    const banner = page.getByRole("region", {
      name: "Сводка правок по файлам",
    });
    await expect(banner).toBeVisible();

    await banner.getByRole("button", { name: /1 файл/ }).click();
    await expect(
      banner.getByRole("button", { name: /Глава 1\. Обзор литературы/ })
    ).toBeVisible();

    await banner.getByRole("button", { name: "Принять все" }).click();
    await expect(page.getByText("Все правки в файлах приняты")).toBeVisible();
    await expect(banner).toHaveCount(0);

    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(banner).toBeVisible();

    await banner.getByRole("button", { name: "Отклонить" }).click();
    await expect(page.getByText("Все правки в файлах отклонены")).toBeVisible();
    await expect(banner).toHaveCount(0);

    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(banner).toBeVisible();
  });

  test("монохромные комментарии: открытие ветки по пину", async ({ page }) => {
    const commentsAside = page.getByRole("complementary", {
      name: "Комментарии к документу",
    });
    const pin = commentsAside.getByRole("button", {
      name: /Комментарий: RAG заметно снижает/,
    });
    await expect(pin).toBeVisible();
    await pin.click();

    await expect(
      commentsAside.getByText(
        "Предложил правку прямо в тексте — примите или отклоните."
      )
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
