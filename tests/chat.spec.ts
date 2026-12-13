import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "@/shared/config/routes";

test.describe("Чат", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.chat("chat-gost-arxiv"));
  });

  test("регрессия против эталона артборда ChatDS", async ({ page }) => {
    await page.getByRole("button", { name: "Показать настройки чата" }).click();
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

  test("Enter на кнопке шапки открывает и закрывает настройки и вкладку «Знания»", async ({
    page,
  }) => {
    const open = page.getByRole("button", { name: "Показать настройки чата" });
    await open.focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("complementary", { name: "Настройки чата" });
    await expect(panel).toBeVisible();

    await panel.getByRole("tab", { name: "Знания" }).click();
    await expect(
      panel.getByRole("button", { name: "Выбрать источники" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Скрыть настройки чата" }).focus();
    await page.keyboard.press("Enter");
    await expect(panel).toHaveCount(0);
  });

  test("переопределение и сброс модели через ModelTrigger", async ({
    page,
  }) => {
    const trigger = page.getByRole("button", { name: /по агенту/i });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const picker = page.getByRole("menu", { name: "Модель для этого чата" });
    await expect(picker).toBeVisible();
    await picker
      .getByRole("menuitemradio", { name: /Claude Opus 5\.5/ })
      .click();
    await expect(picker).toHaveCount(0);

    await expect(
      page.getByRole("button", { name: /Claude Opus 5\.5/ })
    ).toBeVisible();
    await page
      .getByRole("button", { name: /Сбросить|Вернуть по агенту/i })
      .click();
    await expect(
      page.getByRole("button", { name: /по агенту/i })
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

test.describe("Вопрос агента", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.chat("chat-ask-review"));
  });

  test("регрессия против эталона артборда Ask", async ({ page }) => {
    await expect(page).toHaveScreenshot("Ask.png", {
      animations: "disabled",
    });
  });

  test("ответ на вопросы и продолжение диалога", async ({ page }) => {
    const card = page.getByRole("group", { name: "Вопрос агента" });
    await expect(card).toBeVisible();

    await card.getByRole("option", { name: /Последние 3 года/ }).click();
    await card.getByRole("button", { name: "Ответить" }).click();

    await expect(card.getByText("Где искать публикации?")).toBeVisible();
    await card.getByRole("option", { name: /Интернет/ }).click();
    await card.getByRole("button", { name: "Ответить" }).click();

    await expect(card).toHaveCount(0);
    await expect(
      page.getByText("Последние 3 года", { exact: true })
    ).toBeVisible();
    await expect(page.getByText("Интернет", { exact: true })).toBeVisible();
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
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.chat("chat-confirm-web"));
  });

  test("регрессия против эталона артборда Confirm", async ({ page }) => {
    await expect(page).toHaveScreenshot("Confirm.png", {
      animations: "disabled",
    });
  });

  test("«Разрешить в этом чате» добавляет временное разрешение в настройки чата", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Разрешить в этом чате" }).click();
    await expect(
      page.getByRole("button", { name: "Разрешить в этом чате" })
    ).toHaveCount(0);

    await page.getByRole("button", { name: "Показать настройки чата" }).click();
    const panel = page.getByRole("complementary", { name: "Настройки чата" });
    const perms = panel.getByRole("region", {
      name: "Временные разрешения чата",
    });
    await expect(perms.getByText("В этом чате")).toBeVisible();

    await perms.getByRole("button", { name: "Сбросить" }).click();
    await expect(perms.getByText("В этом чате")).toHaveCount(0);
  });

  test("«Отклонить» фиксирует отказ и убирает карточку подтверждения", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Отклонить" }).click();
    await expect(
      page.getByRole("button", { name: "Разрешить в этом чате" })
    ).toHaveCount(0);
    await expect(page.getByText(/отклонено/i).first()).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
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

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);

    await field.fill("Помоги оформить библиографию");
    await field.press("Enter");
    await expect(page).toHaveURL(/\/chats\/chat-draft-/);
  });
});
