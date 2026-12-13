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

  test("геометрия и структура артборда 1440×900", async ({ page }) => {
    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    await expect(rail).toBeVisible();
    const railBox = await rail.boundingBox();
    expect(railBox?.width).toBe(48);

    // 5 верхних (Главная, Папки и чаты, Мои агенты, Библиотека агентов, Источники) + 2 нижних (Настройки, Аккаунт).
    await expect(rail.getByRole("link", { name: "Главная" })).toBeVisible();
    await expect(
      rail.getByRole("button", { name: "Папки и чаты" })
    ).toBeVisible();
    await expect(
      rail.getByRole("button", { name: "Мои агенты" })
    ).toBeVisible();
    await expect(
      rail.getByRole("link", { name: "Библиотека агентов" })
    ).toBeVisible();
    await expect(rail.getByRole("button", { name: "Источники" })).toBeVisible();
    await expect(rail.getByRole("link", { name: "Настройки" })).toBeVisible();
    await expect(rail.getByRole("button", { name: "Аккаунт" })).toBeVisible();

    // Сайдбар закрыт по умолчанию, нет WorkspaceHeader и нет ModelTrigger («По агенту»).
    await expect(page.getByRole("complementary")).toHaveCount(0);
    await expect(page.getByRole("banner")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /По агенту|Модель чата/ })
    ).toHaveCount(0);

    // Вертикальное центрирование .home-col: padding-top = max(48px, 50vh - 56*3) = 282px при 1440×900.
    const newsButton = page.getByRole("button", { name: /Новое в 0\.9/ });
    const newsBox = await newsButton.boundingBox();
    expect(newsBox).not.toBeNull();
    expect(Math.abs((newsBox?.y ?? 0) - 282)).toBeLessThanOrEqual(4);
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

  test("переключатели папки, агента и контекста #", async ({ page }) => {
    const main = page.getByRole("main");

    // 5 вариантов папки: Без папки, ML-курсовая, Статья в журнал, Диплом, Английский B2.
    await main.getByRole("button", { name: "Без папки" }).click();
    const folderPicker = page.getByRole("listbox", { name: "Где создать чат" });
    await expect(folderPicker).toBeVisible();
    await expect(folderPicker.getByRole("option")).toHaveCount(5);
    await folderPicker.getByRole("option", { name: "ML-курсовая" }).click();
    await expect(
      main.getByRole("button", { name: "ML-курсовая", exact: true })
    ).toBeVisible();
    await expect(folderPicker).toHaveCount(0);

    await main
      .getByRole("button", { name: "ML-курсовая", exact: true })
      .click();
    await expect(folderPicker).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(folderPicker).toHaveCount(0);

    // 4 варианта агента: Универсальный, Научный руководитель, Методолог, Нормоконтролёр.
    await main.getByRole("button", { name: "Универсальный" }).click();
    const agentPicker = page.getByRole("listbox", { name: "Выбор агента" });
    await expect(agentPicker).toBeVisible();
    await expect(agentPicker.getByRole("option")).toHaveCount(4);
    await agentPicker.getByRole("option", { name: "Методолог" }).click();
    await expect(
      main.getByRole("button", { name: "Методолог", exact: true })
    ).toBeVisible();
    await expect(agentPicker).toHaveCount(0);

    // Контекстное меню # с 2 пунктами и съёмный чип «Вся библиотека».
    const field = page.getByRole("textbox", { name: "Сообщение агенту" });
    await field.fill("#");
    const hashPicker = page.getByRole("listbox", { name: "Добавить контекст" });
    await expect(hashPicker).toBeVisible();
    await expect(hashPicker.getByRole("option")).toHaveCount(2);
    await hashPicker.getByRole("option", { name: /Вся библиотека/ }).click();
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

  test("все 6 строк «Ждёт вас» и «Недавнее» открывают реальные чаты и документы без 404", async ({
    page,
  }) => {
    const waits = page.getByLabel("Ждёт вас");
    await expect(waits.getByRole("button")).toHaveCount(2);
    const recent = page.getByRole("region", { name: "Недавнее" });
    await expect(recent.getByRole("button")).toHaveCount(4);

    const targets: ReadonlyArray<{
      section: "waits" | "recent";
      name: RegExp;
      url: RegExp;
    }> = [
      {
        section: "waits",
        name: /Идеи для методологии/,
        url: /\/chats\/chat-methodology$/,
      },
      {
        section: "waits",
        name: /Проверка оформления по ГОСТ/,
        url: /\/chats\/chat-gost-error$/,
      },
      {
        section: "recent",
        name: /Курсовая работа: структура и план/,
        url: /\/chats\/chat-gost-arxiv$/,
      },
      {
        section: "recent",
        name: /Метрики качества ответов/,
        url: /\/chats\/chat-metrics$/,
      },
      {
        section: "recent",
        name: /Глава 1\. Обзор литературы\.md/,
        url: /\/documents\/chapter-1$/,
      },
      {
        section: "recent",
        name: /Введение\.md/,
        url: /\/documents\/intro$/,
      },
    ];

    for (const target of targets) {
      await page.goto("/");
      const scope =
        target.section === "waits"
          ? page.getByLabel("Ждёт вас")
          : page.getByRole("region", { name: "Недавнее" });
      await scope.getByRole("button", { name: target.name }).click();
      await expect(page).toHaveURL(target.url);
      await expect(page.getByText("404")).toHaveCount(0);
    }
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
