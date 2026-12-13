import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Источники", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/sources/s1");
    await expect(
      page.getByRole("complementary", { name: "Библиотека источников" })
    ).toBeVisible();
  });

  test("регрессия против эталона артборда Sources", async ({ page }) => {
    await expect(page).toHaveScreenshot("Sources.png", {
      animations: "disabled",
    });
  });

  test("3-зонная библиотека: Базы знаний, Теги и Все источники без «Областей»", async ({
    page,
  }) => {
    const library = page.getByRole("complementary", {
      name: "Библиотека источников",
    });
    const list = library.getByRole("navigation", { name: "Список источников" });

    await expect(library.getByText("Области")).toHaveCount(0);
    await expect(
      library.getByRole("region", { name: "Базы знаний" })
    ).toBeVisible();
    await expect(library.getByRole("region", { name: "Теги" })).toBeVisible();
    await expect(
      library.getByRole("button", { name: /^Все источники/ })
    ).toBeVisible();

    await library.getByRole("button", { name: /^Оформление по ГОСТ/ }).click();
    await expect(
      list.getByRole("link", { name: "ГОСТ Р 7.0.100-2018" })
    ).toBeVisible();
    await expect(
      list.getByRole("link", { name: "Систематический обзор RAG-систем.pdf" })
    ).toHaveCount(0);

    await library.getByRole("button", { name: /^#гост/ }).click();
    await expect(
      list.getByRole("link", { name: "ГОСТ Р 7.0.100-2018" })
    ).toBeVisible();

    await library.getByRole("button", { name: /^Все источники/ }).click();
    await expect(
      list.getByRole("link", { name: "Систематический обзор RAG-систем.pdf" })
    ).toBeVisible();
  });

  test("дублирование и удаление базы знаний с отменой через Toast", async ({
    page,
  }) => {
    const library = page.getByRole("complementary", {
      name: "Библиотека источников",
    });

    await library
      .getByRole("button", { name: "Действия с базой «Курсовая по RAG»" })
      .click();
    await page.getByRole("menuitem", { name: "Дублировать" }).click();
    await expect(
      library.getByRole("button", { name: /^Курсовая по RAG \(копия\)/ })
    ).toBeVisible();
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(
      library.getByRole("button", { name: /^Курсовая по RAG \(копия\)/ })
    ).toHaveCount(0);

    await library
      .getByRole("button", { name: "Действия с базой «Методология и данные»" })
      .click();
    await page.getByRole("menuitem", { name: "Удалить" }).click();
    await expect(
      library.getByRole("button", { name: /^Методология и данные/ })
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(
      library.getByRole("button", { name: /^Методология и данные/ })
    ).toBeVisible();
  });

  test("загрузка mock-файла через модальное окно с привязкой + База и + Тег", async ({
    page,
  }) => {
    const library = page.getByRole("complementary", {
      name: "Библиотека источников",
    });

    await library.getByRole("button", { name: "Загрузить" }).click();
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
      page.getByRole("textbox", { name: "Название источника" })
    ).toHaveValue("Методика оценки.md");
  });

  test("редактирование источника показывает source-unsaved и сохраняется", async ({
    page,
  }) => {
    const nameField = page.getByRole("textbox", { name: "Название источника" });
    const saveButton = page.getByRole("button", { name: "Сохранить" });

    await expect(saveButton).toBeDisabled();
    await nameField.fill("Систематический обзор RAG-систем (ред. 2).pdf");

    const unsaved = page.getByText("Не сохранено");
    await expect(unsaved).toBeVisible();
    await expect(unsaved).toHaveAttribute("data-state", "source-unsaved");
    await expect(saveButton).toBeEnabled();

    await saveButton.click();
    await expect(page.getByText("Источник сохранён")).toBeVisible();
    await expect(page.getByText("Не сохранено")).toHaveCount(0);
    await expect(saveButton).toBeDisabled();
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
