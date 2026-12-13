import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Библиотека агентов", () => {
  test("кадр совпадает с артбордом AgentLibrary", async ({ page }) => {
    await page.goto("/library?agent=l1");
    await expect(
      page.getByRole("heading", { name: "Научный руководитель", level: 1 })
    ).toBeVisible();
    await expect(page).toHaveScreenshot("AgentLibrary.png", {
      animations: "disabled",
    });
  });

  test("геометрия и структура каталога /library и карточки /library?agent=l1", async ({
    page,
  }) => {
    await page.goto("/library");
    await expect(
      page.getByRole("heading", { name: "Библиотека агентов", level: 1 })
    ).toBeVisible();

    // На экране библиотеки нет сайдбара и нет WorkspaceHeader.
    await expect(page.locator("aside")).toHaveCount(0);
    await expect(page.getByRole("main").locator("header")).toHaveCount(0);

    // 3-вкладочный SegmentedControl, поиск и сортировка.
    await expect(page.getByRole("button", { name: /^Шаблоны/ })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Сообщество/ })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Мои публикации/ })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Сортировка:/ })
    ).toBeVisible();

    // 3-колоночная сетка карточек.
    const grid = page.locator(".grid.grid-cols-3").first();
    await expect(grid).toBeVisible();
    const cols = await grid.evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length
    );
    expect(cols).toBe(3);

    // Карточки отображают человекочитаемое имя модели и бейдж новой версии.
    await expect(page.getByText("Claude Sonnet 5.5")).toBeVisible();
    await expect(page.getByText("новая версия").first()).toBeVisible();

    // Переход на полностраничную карточку агента.
    await page.getByRole("button", { name: /Научный руководитель/ }).click();
    await expect(
      page.getByRole("heading", { name: "Научный руководитель", level: 1 })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Библиотека" })
    ).toBeVisible();
    await expect(page.getByText("Что получит ваша копия")).toBeVisible();
    await expect(page.getByText("Использование")).toBeVisible();
    await expect(page.getByText("Пользователей")).toBeVisible();
    await expect(page.getByText("Токены")).toBeVisible();
    await expect(page.getByText("По моделям")).toBeVisible();
    await expect(page.getByText("Вызовы инструментов")).toBeVisible();

    // Вкладка «Инструкция и модель».
    await page.getByRole("button", { name: "Инструкция и модель" }).click();
    await expect(page.getByText("Права и инструменты")).toBeVisible();
    await expect(page.getByText("Глубина рассуждений")).toBeVisible();
  });

  test("поиск, вкладки, категории и сортировка фильтруют каталог", async ({
    page,
  }) => {
    await page.goto("/library");
    const search = page.getByRole("searchbox", {
      name: "Поиск агентов в библиотеке",
    });
    await search.fill("несуществующий агент");
    await expect(page.getByText("Ничего не нашлось.")).toBeVisible();

    await page.getByRole("button", { name: "Сбросить фильтры" }).click();
    await expect(
      page.getByRole("button", { name: /Научный руководитель/ })
    ).toBeVisible();

    // Переключение на «Сообщество» показывает «Ещё N» для категорий.
    await page.getByRole("button", { name: /^Сообщество/ }).click();
    await expect(
      page.getByRole("button", { name: /Рецензент ВАК/ })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /^Ещё / })).toBeVisible();

    // Сортировка через меню.
    await page.getByRole("button", { name: /^Сортировка:/ }).click();
    await page.getByRole("menuitem", { name: "По названию" }).click();
    await expect(
      page.getByRole("button", { name: /^Сортировка:/ })
    ).toContainText("По названию");
  });

  test("карточка агента устанавливается в «Мои агенты» и возвращается в каталог", async ({
    page,
  }) => {
    await page.goto("/library");
    await page
      .getByRole("button", { name: /Исследователь литературы/ })
      .click();
    await expect(
      page.getByRole("heading", { name: "Исследователь литературы", level: 1 })
    ).toBeVisible();

    await page.getByRole("button", { name: "Добавить" }).click();
    await page.getByRole("menuitem", { name: /Мои агенты/ }).click();
    await expect(
      page.getByText("«Исследователь литературы» добавлен в «Мои агенты»")
    ).toBeVisible();

    await page.getByRole("button", { name: "Библиотека" }).click();
    await expect(
      page.getByRole("heading", { name: "Библиотека агентов", level: 1 })
    ).toBeVisible();
  });

  test("выборочное обновление агента через AgentUpdateDialog на карточке /library?agent=l1", async ({
    page,
  }) => {
    await page.goto("/library?agent=l1");
    const updates = page.getByRole("region", {
      name: "Доступное обновление агента",
    });
    await expect(updates).toBeVisible();
    await updates.getByRole("button", { name: "Обновить" }).click();

    const dialog = page.getByRole("dialog", {
      name: "Обновить «Научный руководитель»",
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
        "Агент «Научный руководитель» обновлён · память и папки сохранены"
      )
    ).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    await page.goto("/library");
    const catalogResults = await new AxeBuilder({ page }).analyze();
    expect(
      catalogResults.violations.filter(
        (item) => item.impact === "critical" || item.impact === "serious"
      )
    ).toEqual([]);

    await page.goto("/library?agent=l1");
    const detailResults = await new AxeBuilder({ page }).analyze();
    expect(
      detailResults.violations.filter(
        (item) => item.impact === "critical" || item.impact === "serious"
      )
    ).toEqual([]);
  });
});
