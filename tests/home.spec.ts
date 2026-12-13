import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Главная", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("регрессия против эталона артборда Home", async ({ page }) => {
    await expect(page).toHaveScreenshot("Home.png", {
      animations: "disabled",
    });
  });

  test("клик по новости показывает тост, крестик скрывает пилюлю", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /Новое в 0\.9/ }).click();
    await expect(page.getByText("Открыты заметки о выпуске 0.9")).toBeVisible();
    await page.getByRole("button", { name: "Скрыть" }).click();
    await expect(
      page.getByRole("button", { name: /Новое в 0\.9/ })
    ).toHaveCount(0);
  });

  test("переключатель папки и чип #Вся библиотека", async ({ page }) => {
    const main = page.getByRole("main");
    await main.getByRole("button", { name: "Без папки" }).click();

    const picker = page.getByRole("dialog", { name: "Где создать чат" });
    await expect(picker).toBeVisible();
    await picker.getByRole("button", { name: "ML-курсовая" }).click();
    await expect(
      main.getByRole("button", { name: "ML-курсовая" })
    ).toBeVisible();
    await expect(picker).toHaveCount(0);

    await main.getByRole("button", { name: "ML-курсовая" }).click();
    await expect(picker).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(picker).toHaveCount(0);

    const field = page.getByRole("textbox", { name: "Сообщение агенту" });
    await field.fill("#Вся библиотека ");
    await expect(
      main.getByRole("button", { name: "Убрать «Вся библиотека»" })
    ).toBeVisible();
    await main.getByRole("button", { name: "Убрать «Вся библиотека»" }).click();
    await expect(
      main.getByRole("button", { name: "Убрать «Вся библиотека»" })
    ).toHaveCount(0);
  });

  test("пустой Enter не создаёт чат, текст с Enter создаёт чат и переходит в /chats/", async ({
    page,
  }) => {
    const field = page.getByRole("textbox", { name: "Сообщение агенту" });
    await field.press("Enter");
    await expect(page.getByText(/Чат создан/)).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);

    await field.fill("Проверка поля");
    await field.press("Enter");
    await expect(page.getByText("Чат создан в «Без папки»")).toBeVisible();
    await expect(page).toHaveURL(/\/chats\/chat-home-/);
  });

  test("блоки «Ждёт вас» и 4 ссылки «Недавнее»", async ({ page }) => {
    const waits = page.getByLabel("Ждёт вас");
    await expect(
      waits.getByRole("link", { name: /Идеи для методологии/ })
    ).toBeVisible();
    await expect(
      waits.getByRole("link", { name: /Проверка оформления по ГОСТ/ })
    ).toBeVisible();

    const recent = page.getByRole("region", { name: "Недавнее" });
    await expect(recent.getByRole("link")).toHaveCount(4);
    await expect(
      recent.getByRole("link", { name: /Курсовая работа: структура и план/ })
    ).toBeVisible();
    await expect(
      recent.getByRole("link", { name: /Метрики качества ответов/ })
    ).toBeVisible();
    await expect(
      recent.getByRole("link", { name: /Глава 1\. Обзор литературы\.md/ })
    ).toBeVisible();
    await expect(
      recent.getByRole("link", { name: /Введение\.md/ })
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
