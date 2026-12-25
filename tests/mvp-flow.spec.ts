import { expect, test } from "@playwright/test";

test.describe("Сквозной пользовательский путь 7-экранного MVP", () => {
  test("MvpAuth → MvpHome → MvpFolder → MvpWorkspace → MvpChat → MvpAgents → MvpSources → Выход в MvpAuth", async ({
    page,
  }) => {
    // 1. MvpAuth: валидация, показ/скрытие пароля, вход
    await page.goto("/auth");
    const pwd = page.getByRole("textbox", { name: "Пароль" });
    await pwd.fill("secret123");
    await page.getByRole("button", { name: "Показать пароль" }).click();
    await expect(pwd).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Войти", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);

    // 2. MvpHome: Command Palette (Ctrl + K) + отправка сообщения создаёт живой чат
    await page.keyboard.press("Control+k");
    await expect(
      page.getByRole("dialog", { name: "Поиск и команды" })
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await page
      .getByRole("textbox", { name: "Сообщение агенту" })
      .fill("Сравни метрики RAG");
    await page.getByRole("button", { name: "Отправить" }).click();
    await expect(page).toHaveURL(/\/chats\/chat-home-/);
    await expect(
      page.getByLabel("Шапка чата").getByText("Сравни метрики RAG")
    ).toBeVisible();

    // 3. MvpChat: переключение панели настроек и плоские источники (без баз знаний)
    await page.getByRole("button", { name: "Настройки чата" }).click();
    const settingsPanel = page.getByRole("complementary", {
      name: "Настройки чата",
    });
    await expect(settingsPanel).toBeVisible();
    await settingsPanel.getByRole("tab", { name: "Знания" }).click();
    await expect(settingsPanel.getByText("Базы знаний")).toHaveCount(0);
    await page.getByRole("button", { name: "Настройки чата" }).click();

    // 4. MvpFolder: аккордеоны, «Показать ещё», сворачивание панели, переход к документу
    await page.goto("/folders/ml-coursework");
    await page.getByRole("button", { name: "Показать ещё 2" }).click();
    await expect(page.getByText("Список литературы.md")).toBeVisible();
    await page.getByRole("button", { name: "Скрыть панель папки" }).click();
    await expect(page.getByLabel("Содержимое папки")).toHaveCount(0);
    await page.getByRole("button", { name: "Показать панель папки" }).click();
    await page
      .getByLabel("Содержимое папки")
      .getByRole("button", { name: /Глава 1/ })
      .click();
    await expect(page).toHaveURL(/\/documents\/chapter-1$/);

    // 5. MvpWorkspace: EditingIsland, принятие автодополнения по Tab,
    //    плоский SourcePicker, переключатель Автодополнения и правая панель чата
    await page.getByRole("button", { name: "Стиль текста" }).click();
    await page
      .getByRole("menu", { name: "Стиль текста" })
      .getByRole("menuitem", { name: /Заголовок 2/ })
      .click();
    await expect(page.getByText("Стиль текста: Заголовок 2")).toBeVisible();

    await page.keyboard.press("Tab");
    await expect(page.getByText("Автодополнение принято")).toBeVisible();

    await page
      .getByLabel(/Контекст папки/)
      .getByRole("button", { name: /Источники папки/ })
      .click();
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    await page.getByRole("button", { name: "Готово" }).click();

    await page.getByRole("button", { name: /Действия и экспорт/ }).click();
    const autoItem = page.getByRole("menuitemcheckbox", {
      name: /Автодополнение/,
    });
    await expect(autoItem).toBeVisible();
    await autoItem.click();
    await page.keyboard.press("Escape");

    // Правая панель чата: сворачивание делегированного сообщения и отправка сообщения
    const chatPanel = page.getByRole("complementary", { name: "Чат папки" });
    await chatPanel
      .getByRole("button", { name: "Методолог", exact: true })
      .click();
    await chatPanel
      .getByRole("textbox", { name: "Сообщение в чат папки" })
      .fill("Проверь ссылки в главе 1");
    await chatPanel.getByRole("button", { name: "Отправить" }).click();
    await expect(chatPanel.getByText("Проверь ссылки в главе 1")).toBeVisible();

    // 6. MvpWorkspace → MvpAgents: 2 вкладки и кнопка «Новый чат»
    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    await rail.getByRole("button", { name: "Мои агенты" }).click();
    await expect(page).toHaveURL(/\/agents$/);
    await page.getByRole("tab", { name: "Знания" }).click();
    await expect(
      page.getByRole("group", { name: "Источники агента" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Новый чат" }).click();
    await expect(page).toHaveURL(/\/chats\/chat-agent-/);

    // 7. MvpAgents → MvpSources: боковые фильтры и сброс
    await rail.getByRole("button", { name: "Источники" }).click();
    await expect(page).toHaveURL(/\/sources\//);
    await page.getByRole("button", { name: "Фильтр" }).click();
    await page.getByRole("button", { name: "Тип" }).click();
    await page.getByRole("button", { name: "Файлы" }).click();
    await expect(page.getByRole("button", { name: "Сбросить" })).toBeVisible();
    await page.getByRole("button", { name: "Сбросить" }).click();

    // 8. Выход → MvpAuth
    await rail.getByRole("button", { name: "Аккаунт" }).click();
    await page.getByRole("menuitem", { name: "Выйти" }).click();
    await expect(page).toHaveURL(/\/auth$/);
  });
});
