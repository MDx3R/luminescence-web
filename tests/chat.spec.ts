import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "@/shared/config/routes";

test.describe("Чат", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/chats/bibliography-format");
  });

  test("регрессия против эталона артборда ChatDS", async ({ page }) => {
    await page.getByRole("button", { name: "Настройки чата" }).click();
    await page
      .getByRole("button", { name: /Рассуждения и действия/ })
      .first()
      .click();
    await page.evaluate(() => {
      for (const el of document.querySelectorAll(".overflow-y-auto")) {
        el.scrollTop = 0;
      }
    });
    await expect(page).toHaveScreenshot("ChatDS.png", {
      animations: "disabled",
    });
  });

  test("пустой Enter не пишет в ленту, текст с Enter отправляется", async ({
    page,
  }) => {
    const field = page.getByRole("textbox", { name: "Сообщение агенту" });
    await field.press("Enter");
    await expect(page.getByText("Проверка отправки")).toHaveCount(0);

    await field.fill("Проверка отправки");
    await field.press("Enter");
    await expect(
      page.getByText("Проверка отправки", { exact: true })
    ).toBeVisible();
    await expect(field).toHaveValue("");
  });

  test("лента и поле совпадают с составом артборда", async ({ page }) => {
    await expect(
      page.getByText("Добавь в источник пример для статьи с DOI")
    ).toHaveCount(0);
    await expect(page.getByText("Изменения в источнике")).toHaveCount(0);
    await expect(
      page.getByText(
        "п. 5.6 — вид содержания и средство доступа: «Текст : электронный»"
      )
    ).toBeVisible();
    await expect(page.getByText("Нормоконтролёр")).toBeVisible();
    await expect(page.getByText("проверяет список литературы")).toBeVisible();
    await expect(page.getByRole("button", { name: "2 файла" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Отклонить все" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Принять все" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Настройки чата" }).click();
    await page.getByRole("tab", { name: "Знания" }).click();
    await expect(page.getByRole("button", { name: "Изменить" })).toBeVisible();

    await page
      .locator("form")
      .getByRole("button", { name: "Универсальный" })
      .click();
    await expect(
      page.getByRole("button", { name: "Библиотека агентов" })
    ).toBeVisible();
  });

  test("Enter на кнопке шапки открывает и закрывает настройки", async ({
    page,
  }) => {
    const open = page.getByRole("button", { name: "Настройки чата" });
    await open.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("complementary", { name: "Настройки чата" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Скрыть настройки чата" }).focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("complementary", { name: "Настройки чата" })
    ).toHaveCount(0);
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});

test.describe("Вопрос агента", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/chats/rag-literature-review");
  });

  test("регрессия против эталона артборда Ask", async ({ page }) => {
    await expect(page).toHaveScreenshot("Ask.png", {
      animations: "disabled",
    });
  });

  test("короткая реплика без кнопок копирования и сведений", async ({
    page,
  }) => {
    await expect(page.getByRole("button", { name: "Копировать" })).toHaveCount(
      0
    );
    await expect(
      page.getByRole("button", { name: "Сведения о генерации" })
    ).toHaveCount(0);
  });

  test("цифра 1 отвечает на первый вопрос", async ({ page }) => {
    const card = page.getByRole("group", { name: "Вопрос агента" });
    await card.focus();
    await page.keyboard.press("1");
    await expect(page.getByText("Где искать публикации?")).toBeVisible();
    await expect(page.getByText("Последние 3 года")).toHaveCount(0);
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});

test.describe("Подтверждение действия", () => {
  test("короткая реплика без кнопок копирования и сведений", async ({
    page,
  }) => {
    await page.goto("/chats/fresh-papers-cleanup");
    await expect(page.getByRole("button", { name: "Копировать" })).toHaveCount(
      0
    );
    await expect(
      page.getByRole("button", { name: "Сведения о генерации" })
    ).toHaveCount(0);
  });

  test("регрессия против эталона артборда Confirm", async ({ page }) => {
    await page.goto("/chats/fresh-papers-cleanup");
    await expect(page).toHaveScreenshot("Confirm.png", {
      animations: "disabled",
    });
  });

  test("Enter разрешает и показывает следующий запрос", async ({ page }) => {
    await page.goto("/chats/fresh-papers-cleanup");
    const card = page.getByRole("alertdialog", { name: "Искать в интернете?" });
    await card.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("alertdialog", { name: "Удалить 2 файла из папки?" })
    ).toBeVisible();
    await expect(
      page.getByText("Поиск в интернете · разрешено один раз")
    ).toBeVisible();
    await expect(
      page.getByText("Нашёл три свежие работы", { exact: false })
    ).toBeVisible();
    await expect(
      page.getByText("Файлы можно вернуть из корзины в течение 30 дней")
    ).toHaveCount(0);
  });

  test("после Enter и Escape лента дописывает завершение", async ({ page }) => {
    await page.goto("/chats/fresh-papers-cleanup");
    const card = page.getByRole("alertdialog", { name: "Искать в интернете?" });
    await card.focus();
    await page.keyboard.press("Enter");
    const deletion = page.getByRole("alertdialog", {
      name: "Удалить 2 файла из папки?",
    });
    await deletion.focus();
    await page.keyboard.press("Escape");
    await expect(
      page.getByText(
        "Нашёл три свежие работы 2025–2026 годов и добавил их в «Заметки к теме». Устаревших черновиков два — они повторяют текст главы 1."
      )
    ).toBeVisible();
    await expect(
      page.getByText("Готово: заметки обновлены, черновики оставил на месте.")
    ).toBeVisible();
    await expect(page.getByText("6 шагов · 21,7 с")).toBeVisible();
    await expect(
      page.getByText("Удаление черновиков · отклонено")
    ).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Сообщение агенту" })
    ).toBeVisible();
  });

  test("Escape отклоняет запрос", async ({ page }) => {
    await page.goto("/chats/fresh-papers-cleanup");
    const card = page.getByRole("alertdialog", { name: "Искать в интернете?" });
    await card.focus();
    await page.keyboard.press("Escape");
    await expect(page.getByText("Поиск в интернете · отклонено")).toBeVisible();
    await expect(
      page.getByRole("alertdialog", { name: "Удалить 2 файла из папки?" })
    ).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    await page.goto("/chats/fresh-papers-cleanup");
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});

test.describe("Новый чат", () => {
  test("открывается, отправляет запрос и без нарушений доступности", async ({
    page,
  }) => {
    await page.goto(routes.chat("new"));
    const field = page.getByRole("textbox", { name: "Сообщение агенту" });
    await expect(field).toBeVisible();

    await field.fill("Помоги оформить библиографию");
    await field.press("Enter");
    await expect(
      page.getByText("Помоги оформить библиографию", { exact: true })
    ).toBeVisible();
    await expect(field).toHaveValue("");

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
