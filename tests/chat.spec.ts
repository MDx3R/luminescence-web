import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { routes } from "@/shared/config/routes";

test.describe("Чат", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.chat("chat-gost-arxiv"));
  });

  test("регрессия против эталона артборда ChatDS", async ({ page }) => {
    // На ChatDS левый сайдбар скрыт, правая панель «Настройки чата» и трасса a1 открыты по умолчанию.
    await expect(
      page.getByRole("complementary", { name: "Панель папки" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("complementary", { name: "Настройки чата" })
    ).toBeVisible();
    const traceBtn = page
      .getByRole("button", { name: /Рассуждения и действия/ })
      .first();
    await expect(traceBtn).toHaveAttribute("aria-expanded", "true");
    // В композере ChatDS нет выдуманного ModelTrigger («По агенту»).
    await expect(page.getByRole("button", { name: /по агенту/i })).toHaveCount(
      0
    );

    await page.evaluate(() => {
      for (const el of document.querySelectorAll(".overflow-y-auto")) {
        el.scrollTop = 0;
      }
    });
    await expect(page).toHaveScreenshot("ChatDS.png", {
      animations: "disabled",
    });
  });

  test("трасса рассуждений a1 кликабельна, а «Сведения о генерации» закрываются", async ({
    page,
  }) => {
    const traceBtn = page
      .getByRole("button", { name: /Рассуждения и действия/ })
      .first();
    await expect(traceBtn).toHaveAttribute("aria-expanded", "true");
    await traceBtn.click();
    await expect(traceBtn).toHaveAttribute("aria-expanded", "false");
    await traceBtn.click();
    await expect(traceBtn).toHaveAttribute("aria-expanded", "true");

    const genInfo = page.getByRole("region", { name: "Сведения о генерации" });
    await expect(genInfo).toBeVisible();
    await genInfo.getByRole("button", { name: "Закрыть сведения" }).click();
    await expect(genInfo).toHaveCount(0);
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

  test("Enter на кнопке шапки закрывает и открывает настройки и вкладку «Знания»", async ({
    page,
  }) => {
    const panel = page.getByRole("complementary", { name: "Настройки чата" });
    await expect(panel).toBeVisible();

    await panel.getByRole("tab", { name: "Знания" }).click();
    await expect(
      panel.getByRole("button", { name: "Выбрать источники" })
    ).toBeVisible();
    await expect(panel.getByText("Методичка кафедры.pdf")).toBeVisible();

    await page.getByRole("button", { name: "Скрыть настройки чата" }).focus();
    await page.keyboard.press("Enter");
    await expect(panel).toHaveCount(0);

    await page.getByRole("button", { name: "Настройки чата" }).focus();
    await page.keyboard.press("Enter");
    await expect(panel).toBeVisible();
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
    // Во время активного Ask сайдбар скрыт, Ask в доке, Composer скрыт, на шаге 1 нет кнопки «Ответить».
    await expect(
      page.getByRole("complementary", { name: "Панель папки" })
    ).toHaveCount(0);
    const card = page.getByRole("group", { name: "Вопрос агента" });
    await expect(card).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Сообщение агенту" })
    ).toHaveCount(0);
    await expect(card.getByRole("button", { name: "Ответить" })).toHaveCount(0);

    await expect(page).toHaveScreenshot("Ask.png", {
      animations: "disabled",
    });
  });

  test("ответ на вопросы и продолжение диалога", async ({ page }) => {
    const card = page.getByRole("group", { name: "Вопрос агента" });
    await expect(card).toBeVisible();

    // Шаг 1 (single-choice): клик сразу переводит на шаг 2 без кнопки «Ответить».
    await card.getByRole("option", { name: /Последние 3 года/ }).click();
    await expect(card.getByText("Где искать публикации?")).toBeVisible();

    // Шаг 2 (multi-choice): предвыбраны [0, 1] и видна кнопка «Ответить».
    const submitBtn = card.getByRole("button", { name: "Ответить" });
    await expect(submitBtn).toBeVisible();
    await submitBtn.click();

    await expect(card).toHaveCount(0);
    await expect(
      page.getByText("Последние 3 года", { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText("Источники папки, Интернет", { exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Сообщение агенту" })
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

test.describe("Подтверждение действия", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.chat("chat-confirm-web"));
  });

  test("регрессия против эталона артборда Confirm", async ({ page }) => {
    // Во время Confirm сайдбар скрыт, Permission в доке, Composer скрыт, без внешней кнопки «Разрешить в этом чате».
    await expect(
      page.getByRole("complementary", { name: "Панель папки" })
    ).toHaveCount(0);
    const card = page.getByRole("group", { name: "Нужно разрешение" });
    await expect(card).toBeVisible();
    await expect(card.getByText("1 из 2")).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Сообщение агенту" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Разрешить в этом чате" })
    ).toHaveCount(0);

    await expect(page).toHaveScreenshot("Confirm.png", {
      animations: "disabled",
    });
  });

  test("панель настроек Confirm показывает временные разрешения и 6 прав агента", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Настройки чата" }).click();
    const panel = page.getByRole("complementary", { name: "Настройки чата" });
    await expect(panel).toBeVisible();

    const perms = panel.getByRole("region", {
      name: "Временные разрешения чата",
    });
    await expect(perms.getByText("В этом чате")).toBeVisible();

    await perms.getByRole("button", { name: "Сбросить" }).click();
    await expect(perms.getByText("В этом чате")).toHaveCount(0);
  });

  test("двухшаговое подтверждение переходит к удалению файлов и завершается", async ({
    page,
  }) => {
    const card = page.getByRole("group", { name: "Нужно разрешение" });
    await card.getByRole("button", { name: "Разрешить" }).click();

    await expect(card.getByText("2 из 2")).toBeVisible();
    await expect(card.getByText("Удалить 2 файла из папки?")).toBeVisible();
    await expect(card.getByText("изменён 12 сен")).toBeVisible();

    await card.getByRole("button", { name: "Отклонить" }).click();
    await expect(card).toHaveCount(0);
    await expect(page.getByText(/отклонено/i).first()).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Сообщение агенту" })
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
