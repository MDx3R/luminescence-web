import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Агенты", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/agents");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("регрессия против эталона артборда MyAgents", async ({ page }) => {
    await expect(page).toHaveScreenshot("MyAgents.png", {
      animations: "disabled",
    });
  });

  test("регрессия против эталона артборда Agents в контексте папки", async ({
    page,
  }) => {
    await page.goto("/agents?folder=ml-coursework&agent=an");
    await expect(
      page.getByRole("heading", { level: 1, name: "Аналитик литературы" })
    ).toBeVisible();
    await expect(page).toHaveScreenshot("Agents.png", {
      animations: "disabled",
    });
  });

  test("геометрия и структура экрана агента папки Agents.dc.html", async ({
    page,
  }) => {
    await page.goto("/agents?folder=ml-coursework&agent=an");

    const heading = page.getByRole("heading", {
      level: 1,
      name: "Аналитик литературы",
    });
    await expect(heading).toBeVisible();

    // 1. Левый сайдбар папки шириной 280px с разделом «Агенты»
    const sidebar = page.locator("aside").first();
    await expect(sidebar).toBeVisible();
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox?.width).toBe(280);
    await expect(sidebar.getByText("ML-курсовая")).toBeVisible();
    await expect(sidebar.getByRole("tab", { name: "Агенты" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    // 2. Шапка WorkspaceHeader: только кнопка сайдбара (0 лишних кнопок)
    const header = page.getByRole("main").locator('header[aria-label="Агент"]');
    await expect(header).toBeVisible();
    await expect(header.getByRole("button")).toHaveCount(1);
    await expect(header.getByRole("link")).toHaveCount(0);
    await expect(header.getByText("Агенты", { exact: true })).toBeVisible();
    await expect(
      header.getByText("Аналитик литературы", { exact: true })
    ).toBeVisible();

    // 3. View-mode <h1>, кнопка инлайн-редактирования и полоса 8 оттенков
    await expect(
      page.getByRole("button", { name: "Изменить имя и роль" })
    ).toBeVisible();
    const hues = page.getByRole("radiogroup", { name: "Цвет" });
    await expect(hues.getByRole("radio")).toHaveCount(8);

    // 4. Плавающий островок действий внизу
    const island = page.getByRole("toolbar", { name: "Действия с агентом" });
    await expect(island).toBeVisible();
    await expect(
      island.getByRole("button", { name: "История версий" })
    ).toBeVisible();
    await expect(
      island.getByRole("button", { name: "Сохранить" })
    ).toBeDisabled();
    await expect(island.getByRole("button", { name: "Ещё" })).toBeVisible();

    // 5. Ровно 4 вкладки для локального агента папки и 2 режима для edit
    const tabs = page.getByRole("main").getByRole("tablist").getByRole("tab");
    await expect(tabs).toHaveCount(4);
    await page.getByRole("tab", { name: "Права" }).click();
    const editGroup = page.getByRole("group", { name: "Правка документов" });
    await expect(editGroup.getByRole("button")).toHaveCount(2);
    await expect(
      editGroup.getByRole("button", { name: "Всегда" })
    ).toBeVisible();
    await expect(
      editGroup.getByRole("button", { name: "Запретить" })
    ).toBeVisible();
  });

  test("геометрия и структура экрана «Мои агенты» MyAgents.dc.html", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "Научный руководитель" })
    ).toBeVisible();

    const sidebar = page.locator("aside").first();
    await expect(sidebar).toBeVisible();
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox?.width).toBe(280);
    await expect(sidebar.getByText("Мои агенты")).toBeVisible();
    await expect(
      sidebar.getByRole("button", { name: "Добавить агента" })
    ).toBeVisible();
    await expect(
      sidebar.getByRole("button", { name: "Найти агента" })
    ).toBeVisible();
    await expect(sidebar.getByRole("button", { name: "Все" })).toBeVisible();
    await expect(sidebar.getByRole("button", { name: "Мои" })).toBeVisible();
    await expect(
      sidebar.getByRole("button", { name: "Из библиотеки" })
    ).toBeVisible();

    await sidebar.getByRole("button", { name: "Добавить агента" }).click();
    await expect(
      page.getByRole("menuitem", { name: "Новый агент" })
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Найти в библиотеке" })
    ).toBeVisible();
    await expect(page.getByText("Перенести из папки")).toBeVisible();
    await page.keyboard.press("Escape");

    const island = page.getByRole("toolbar", { name: "Действия с агентом" });
    await expect(island).toBeVisible();
    await expect(
      island.getByRole("button", { name: "Из библиотеки" })
    ).toBeVisible();
  });

  test("регрессия против эталона артборда AgentPublish", async ({ page }) => {
    await page.goto("/agents?folder=ml-coursework&agent=an&publish=1");
    const dialog = page.getByRole("dialog", { name: "Опубликовать агента" });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveScreenshot("AgentPublish.png", {
      animations: "disabled",
    });
  });

  test("геометрия и структура диалога публикации AgentPublish.dc.html", async ({
    page,
  }) => {
    await page.goto("/agents?folder=ml-coursework&agent=an&publish=1");
    const dialog = page.getByRole("dialog", { name: "Опубликовать агента" });
    await expect(dialog).toBeVisible();

    await expect(
      dialog.getByRole("button", { name: "По ссылке" })
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "В библиотеку" })
    ).toBeVisible();
    await expect(dialog.getByText("Аналитик литературы")).toBeVisible();
    await expect(dialog.getByText("Базы знаний и источники")).toBeVisible();
    await expect(dialog.getByText("Выбрано 3 из 3")).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "#препринт" })
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "#методичка" })
    ).toBeVisible();
    await expect(dialog.getByRole("checkbox")).toHaveCount(3);
    await expect(dialog.getByText("Примечание к версии")).toBeVisible();
    await expect(dialog.getByText("необязательно")).toBeVisible();
    await expect(
      dialog.getByText("Память и чаты останутся личными")
    ).toBeVisible();

    // Фильтр по тегу сужает список источников.
    await dialog.getByRole("button", { name: "#препринт" }).click();
    await expect(dialog.getByRole("checkbox")).toHaveCount(1);
    await dialog.getByRole("button", { name: "Все" }).click();
    await expect(dialog.getByRole("checkbox")).toHaveCount(3);
  });

  test("диалог публикации переключает доступность и закрывается по Escape", async ({
    page,
  }) => {
    await page.goto("/agents?agent=st");
    await page.getByRole("button", { name: "Опубликовать" }).click();
    const dialog = page.getByRole("dialog", { name: "Опубликовать агента" });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "По ссылке" }).click();
    await expect(
      dialog.getByRole("button", { name: "Опубликовать по ссылке" })
    ).toBeVisible();

    const attachSwitch = dialog.getByRole("switch", {
      name: "Приложить знания",
    });
    await expect(attachSwitch).toHaveAttribute("aria-checked", "true");
    await attachSwitch.click();
    await expect(attachSwitch).toHaveAttribute("aria-checked", "false");

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("6 канонических разрешений отображаются и переключаются на вкладке «Права»", async ({
    page,
  }) => {
    await page.getByRole("tab", { name: "Права" }).click();
    const permPanel = page.getByRole("tabpanel", { name: "Права" });
    await expect(permPanel.getByRole("group")).toHaveCount(6);

    const webGroup = permPanel.getByRole("group", {
      name: "Поиск в интернете",
    });
    await webGroup.getByRole("button", { name: "Всегда" }).click();
    await expect(
      webGroup.getByRole("button", { name: "Всегда" })
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("ModelConfig переключает режим Auto и раскрывает 6 параметров генерации", async ({
    page,
  }) => {
    const autoSwitch = page.getByRole("switch", { name: /Авто|Auto/i });
    await expect(autoSwitch).toBeVisible();
    await autoSwitch.click();

    await page.getByRole("button", { name: "Высокая" }).click();
    await expect(page.getByRole("button", { name: "Высокая" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    const paramsToggle = page.getByRole("button", { name: /Параметры/i });
    await paramsToggle.click();
    await expect(page.getByText("Температура")).toBeVisible();
    await expect(page.getByText("Top-p")).toBeVisible();
    await expect(page.getByText("Top-k")).toBeVisible();
    await expect(page.getByText("Макс. токенов")).toBeVisible();
    await expect(page.getByText("Seed")).toBeVisible();
    await expect(page.getByText("Штраф повторов")).toBeVisible();
  });

  test("вкладка «Папки» показывает подключённые папки и счётчик памяти", async ({
    page,
  }) => {
    await page.getByRole("tab", { name: "Папки", exact: true }).click();
    await expect(page.getByText("Память: 1 запись")).toBeVisible();
    await expect(page.getByText("Память: 0 записей")).toBeVisible();
  });

  test("локальный агент переносится в «Мои агенты», а общий в папке копируется локально", async ({
    page,
  }) => {
    await page.goto("/agents?folder=ml-coursework&agent=an");
    const island = page.getByRole("toolbar", { name: "Действия с агентом" });
    await island.getByRole("button", { name: "Ещё" }).click();
    await page
      .getByRole("menuitem", { name: "Перенести в Мои агенты" })
      .click();
    await expect(
      page.getByText("Агент перенесён в «Мои агенты»")
    ).toBeVisible();

    await page.goto("/agents?folder=ml-coursework&agent=mt");
    await expect(
      page.getByRole("button", { name: "Сделать локальную копию" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Сделать локальную копию" }).click();
    await expect(
      page.getByText("Создана локальная копия в папке")
    ).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    await page.goto("/agents?folder=ml-coursework&agent=an");
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
