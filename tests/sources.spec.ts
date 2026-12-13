import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Источники", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/sources/s1");
    await expect(
      page.getByRole("complementary", { name: "Источники" })
    ).toBeVisible();
  });

  test("регрессия против эталона артборда Sources", async ({ page }) => {
    await expect(page).toHaveScreenshot("Sources.png", {
      animations: "disabled",
    });
  });

  test("геометрия и структура: 48px рельса, единый 280px сайдбар с 3 зонами, шапка, 4 раздела и островок", async ({
    page,
  }) => {
    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    const railBox = await rail.boundingBox();
    expect(railBox?.width).toBe(48);

    const sidebars = page.getByRole("complementary");
    await expect(sidebars).toHaveCount(1);
    const sidebar = page.getByRole("complementary", { name: "Источники" });
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox?.width).toBe(280);

    await expect(sidebar.getByText("Области")).toHaveCount(0);
    await expect(
      sidebar.getByRole("tab", { name: "Базы знаний" })
    ).toBeVisible();
    await expect(sidebar.getByRole("tab", { name: "Теги" })).toBeVisible();
    await expect(
      sidebar.getByRole("tab", { name: "Все источники" })
    ).toHaveAttribute("aria-selected", "true");

    const header = page.locator('header[aria-label="Шапка источника"]');
    await expect(header).toBeVisible();
    await expect(header.getByRole("button", { name: "Сохранить" })).toHaveCount(
      0
    );
    await expect(
      header.getByRole("button", { name: "Визуальный режим" })
    ).toBeVisible();
    await expect(
      header.getByRole("button", { name: "Исходный Markdown" })
    ).toBeVisible();
    await expect(
      header.getByRole("button", { name: "Оглавление" })
    ).toBeVisible();
    await expect(
      header.getByRole("button", { name: "Настройки источника" })
    ).toBeVisible();

    const main = page.getByRole("main");
    await expect(
      main.getByRole("heading", {
        level: 1,
        name: "Систематический обзор RAG-систем",
      })
    ).toBeVisible();
    const h2Headings = main.getByRole("heading", { level: 2 });
    await expect(h2Headings).toHaveCount(4);
    await expect(h2Headings).toHaveText([
      "Введение",
      "Три поколения RAG",
      "Сравнение на открытых наборах",
      "Метрики",
    ]);

    const island = main.getByRole("toolbar", { name: "Действия с источником" });
    await expect(island).toBeVisible();
    await expect(
      island.getByRole("button", { name: "История версий" })
    ).toBeVisible();
    await expect(
      island.getByRole("button", { name: "Сохранить" })
    ).toBeDisabled();
    await expect(island.getByRole("button", { name: "Ещё" })).toBeVisible();
  });

  test("переключение 3 взаимоисключающих зон: Базы знаний, Теги и Все источники", async ({
    page,
  }) => {
    const sidebar = page.getByRole("complementary", { name: "Источники" });

    await sidebar.getByRole("tab", { name: "Базы знаний" }).click();
    await expect(
      sidebar.getByRole("button", { name: /^Оформление по ГОСТ/ })
    ).toBeVisible();
    await expect(
      sidebar.getByRole("button", {
        name: "Систематический обзор RAG-систем.pdf",
      })
    ).toHaveCount(0);

    await sidebar.getByRole("button", { name: /^Оформление по ГОСТ/ }).click();
    await expect(
      sidebar.getByRole("button", { name: "ГОСТ Р 7.0.100-2018", exact: true })
    ).toBeVisible();
    await expect(
      sidebar.getByRole("button", {
        name: "Систематический обзор RAG-систем.pdf",
        exact: true,
      })
    ).toHaveCount(0);

    await sidebar.getByRole("tab", { name: "Теги" }).click();
    await sidebar.getByRole("button", { name: /^гост/ }).click();
    await expect(
      sidebar.getByRole("button", { name: "ГОСТ Р 7.0.100-2018", exact: true })
    ).toBeVisible();

    await sidebar.getByRole("tab", { name: "Все источники" }).click();
    await expect(
      sidebar.getByRole("button", {
        name: "Систематический обзор RAG-систем.pdf",
        exact: true,
      })
    ).toBeVisible();
  });

  test("дублирование и удаление базы знаний с отменой через Toast", async ({
    page,
  }) => {
    const sidebar = page.getByRole("complementary", { name: "Источники" });
    await sidebar.getByRole("tab", { name: "Базы знаний" }).click();

    await sidebar.getByRole("button", { name: /^Курсовая по RAG/ }).hover();
    await sidebar
      .getByRole("button", { name: "Действия с базой «Курсовая по RAG»" })
      .click();
    await page.getByRole("menuitem", { name: "Дублировать" }).click();
    await expect(
      sidebar.getByRole("button", { name: /^Курсовая по RAG \(копия\)/ })
    ).toBeVisible();
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(
      sidebar.getByRole("button", { name: /^Курсовая по RAG \(копия\)/ })
    ).toHaveCount(0);

    await sidebar
      .getByRole("button", { name: /^Методология и данные/ })
      .hover();
    await sidebar
      .getByRole("button", { name: "Действия с базой «Методология и данные»" })
      .click();
    await page.getByRole("menuitem", { name: "Удалить базу" }).click();
    await expect(
      sidebar.getByRole("button", { name: /^Методология и данные/ })
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(
      sidebar.getByRole("button", { name: /^Методология и данные/ })
    ).toBeVisible();
  });

  test("переключение Визуальный/Markdown и просмотр истории версий из островка", async ({
    page,
  }) => {
    const header = page.locator('header[aria-label="Шапка источника"]');
    const main = page.getByRole("main");

    await header.getByRole("button", { name: "Исходный Markdown" }).click();
    await expect(main.locator("pre")).toContainText("## Введение");

    await header.getByRole("button", { name: "Визуальный режим" }).click();
    await expect(
      main.getByRole("heading", { level: 2, name: "Введение" })
    ).toBeVisible();

    const island = main.getByRole("toolbar", { name: "Действия с источником" });
    await island.getByRole("button", { name: "История версий" }).click();
    const versionsDialog = page.getByRole("dialog", { name: "Версии" });
    await expect(versionsDialog).toBeVisible();
    await versionsDialog.getByRole("button", { name: /v2/ }).click();

    await expect(
      main.getByRole("button", { name: "Восстановить" })
    ).toBeVisible();
    await main
      .getByRole("button", { name: "Вернуться к текущей версии" })
      .click();
    await expect(
      main.getByRole("heading", { level: 2, name: "Введение" })
    ).toBeVisible();
  });

  test("настройки источника: изменение названия показывает source-unsaved и сохраняется из островка", async ({
    page,
  }) => {
    const header = page.locator('header[aria-label="Шапка источника"]');
    const island = page
      .getByRole("main")
      .getByRole("toolbar", { name: "Действия с источником" });
    const saveButton = island.getByRole("button", { name: "Сохранить" });

    await expect(saveButton).toBeDisabled();
    await header.getByRole("button", { name: "Настройки источника" }).click();

    const dialog = page.getByRole("dialog", { name: "Настройки источника" });
    await expect(dialog).toBeVisible();
    await dialog
      .getByRole("textbox", { name: "Название источника" })
      .fill("Систематический обзор RAG-систем (ред. 2).pdf");
    await dialog.getByRole("button", { name: "Готово" }).click();

    const unsaved = page.getByText("Не сохранено");
    await expect(unsaved).toBeVisible();
    await expect(unsaved).toHaveAttribute("data-state", "source-unsaved");
    await expect(saveButton).toBeEnabled();

    await saveButton.click();
    await expect(page.getByText("Источник сохранён")).toBeVisible();
    await expect(page.getByText("Не сохранено")).toHaveCount(0);
    await expect(saveButton).toBeDisabled();
  });

  test("загрузка mock-файла через модальное окно с привязкой + База и + Тег", async ({
    page,
  }) => {
    const sidebar = page.getByRole("complementary", { name: "Источники" });

    await sidebar.getByRole("button", { name: "Добавить источники" }).click();
    const dialog = page.getByRole("dialog", { name: "Загрузить файл" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("+ База")).toBeVisible();
    await expect(
      dialog.getByText("+ Тег", { exact: true }).first()
    ).toBeVisible();

    await dialog.getByRole("button", { name: "Методика оценки.md" }).click();
    await dialog.getByRole("checkbox", { name: "Курсовая по RAG" }).click();
    await dialog
      .getByRole("textbox", { name: "Новый тег для файла" })
      .fill("оценка");
    await dialog.getByRole("button", { name: "+ Тег" }).click();
    await expect(dialog.getByText("#оценка")).toBeVisible();

    await dialog.getByRole("button", { name: "Добавить в источники" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(
      page.getByText("Файл «Методика оценки.md» добавлен в источники")
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Методика оценки.md" })
    ).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) =>
        violation.impact === "critical" || violation.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
