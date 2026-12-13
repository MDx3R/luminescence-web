import { expect, test } from "@playwright/test";

test.describe("Navigation map: Rail, Sidebar, Account menu, and Home links", () => {
  test("renders exact 5 top + 2 footer Rail controls and navigates cleanly", async ({
    page,
  }) => {
    await page.goto("/");

    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    await expect(rail).toBeVisible();

    // На главной сайдбар свёрнут по умолчанию.
    await expect(
      page.getByRole("complementary", { name: "Панель папки" })
    ).toHaveCount(0);

    // В рельсе ровно 7 контролов (5 сверху + 2 снизу), без выдуманных search и panel-left.
    await expect(rail.getByRole("link")).toHaveCount(3);
    await expect(rail.getByRole("button")).toHaveCount(4);
    await expect(
      rail.getByRole("button", { name: "Поиск и команды" })
    ).toHaveCount(0);
    await expect(
      rail.getByRole("button", { name: /Свернуть панель|Развернуть панель/ })
    ).toHaveCount(0);

    // 1. Папки и чаты открывают и закрывают сайдбар папки.
    const foldersBtn = rail.getByRole("button", { name: "Папки и чаты" });
    await foldersBtn.click();
    await expect(
      page.getByRole("complementary", { name: "Панель папки" })
    ).toBeVisible();
    await foldersBtn.click();
    await expect(
      page.getByRole("complementary", { name: "Панель папки" })
    ).toHaveCount(0);

    // 2. Мои агенты -> /agents.
    await rail.getByRole("button", { name: "Мои агенты" }).click();
    await expect(page).toHaveURL(/\/agents$/);
    await expect(
      page.getByRole("complementary", { name: "Мои агенты" })
    ).toBeVisible();

    // 3. Библиотека агентов -> /library (без сайдбара по умолчанию).
    await rail.getByRole("link", { name: "Библиотека агентов" }).click();
    await expect(page).toHaveURL(/\/library$/);
    await expect(
      page.getByRole("complementary", { name: "Мои агенты" })
    ).toHaveCount(0);

    // 4. Источники -> /sources/s1.
    await rail.getByRole("button", { name: "Источники" }).click();
    await expect(page).toHaveURL(/\/sources\/s1$/);

    // 5. Настройки -> /profile.
    await rail.getByRole("link", { name: "Настройки" }).click();
    await expect(page).toHaveURL(/\/profile$/);

    // 6. Главная -> /.
    await rail.getByRole("link", { name: "Главная" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("Account menu navigates to Profile, Upgrade plans, and shows Logout toast", async ({
    page,
  }) => {
    await page.goto("/");

    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    const accountTrigger = rail.getByRole("button", { name: "Аккаунт" });

    await accountTrigger.click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(menu).toContainText("Дмитрий");
    await expect(menu).toContainText("dmitry@example.com");
    await expect(menu).toContainText("Free");

    await menu.getByRole("menuitem", { name: "Профиль" }).click();
    await expect(page).toHaveURL(/\/profile$/);

    await accountTrigger.click();
    await page
      .getByRole("menu")
      .getByRole("menuitem", { name: "Улучшить тариф" })
      .click();
    await expect(page).toHaveURL(/\/profile\?plans=1$/);

    await accountTrigger.click();
    await page
      .getByRole("menu")
      .getByRole("menuitem", { name: "Выйти" })
      .click();
    await expect(page.getByText("Вы вышли из аккаунта")).toBeVisible();
  });

  test("all 6 Home links resolve to real chats and documents without 404s", async ({
    page,
  }) => {
    const targets = [
      { label: /Идеи для методологии/, url: /\/chats\/chat-methodology$/ },
      {
        label: /Проверка оформления по ГОСТ/,
        url: /\/chats\/chat-gost-error$/,
      },
      {
        label: /Курсовая работа: структура и план/,
        url: /\/chats\/chat-gost-arxiv$/,
      },
      { label: /Метрики качества ответов/, url: /\/chats\/chat-metrics$/ },
      {
        label: /Глава 1\. Обзор литературы\.md/,
        url: /\/documents\/chapter-1$/,
      },
      { label: /Введение\.md/, url: /\/documents\/intro$/ },
    ];

    for (const target of targets) {
      await page.goto("/");
      const link = page.getByRole("link", { name: target.label }).first();
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(target.url);
      await expect(page.getByText("404")).toHaveCount(0);
    }
  });

  test("clicking folder agent stays in folder sidebar and clicking global agent opens global sheet", async ({
    page,
  }) => {
    await page.goto("/");

    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    await rail.getByRole("button", { name: "Папки и чаты" }).click();

    const folderSidebar = page.getByRole("complementary", {
      name: "Панель папки",
    });
    await expect(folderSidebar).toBeVisible();

    // Переключаемся на зону «Агенты» папки ML-курсовая.
    await folderSidebar.getByRole("tab", { name: "Агенты" }).click();
    await expect(
      folderSidebar.getByRole("button", { name: "Новый агент" })
    ).toBeVisible();
    await expect(folderSidebar).toContainText("Аналитик литературы");
    await expect(folderSidebar).toContainText("Нормоконтролёр");
    await expect(folderSidebar).toContainText("Методолог");

    // Клик по локальному агенту папки оставляет сайдбар в режиме папки (не /library и не «Мои агенты»).
    await folderSidebar.getByText("Аналитик литературы").click();
    await expect(page).toHaveURL(/\/agents\?folder=ml-coursework&agent=an$/);
    await expect(
      page.getByRole("complementary", { name: "Панель папки" })
    ).toBeVisible();
    await expect(
      page.getByRole("complementary", { name: "Мои агенты" })
    ).toHaveCount(0);

    // Переход в «Мои агенты» и выбор глобального агента.
    await rail.getByRole("button", { name: "Мои агенты" }).click();
    const myAgentsSidebar = page.getByRole("complementary", {
      name: "Мои агенты",
    });
    await expect(myAgentsSidebar).toBeVisible();
    await myAgentsSidebar.getByText("Статистик").click();
    await expect(page).toHaveURL(/\/agents\?agent=st$/);
  });

  test("folder sidebar switches between documents and chats cleanly", async ({
    page,
  }) => {
    await page.goto("/");

    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    await rail.getByRole("button", { name: "Папки и чаты" }).click();

    const folderSidebar = page.getByRole("complementary", {
      name: "Панель папки",
    });
    await folderSidebar.getByRole("tab", { name: "Документы" }).click();
    await folderSidebar.getByText("Глава 1. Обзор литературы").click();
    await expect(page).toHaveURL(/\/documents\/chapter-1$/);

    await folderSidebar.getByRole("tab", { name: "Чаты" }).click();
    await folderSidebar.getByText("Оформление препринта arXiv по ГОСТ").click();
    await expect(page).toHaveURL(/\/chats\/chat-gost-arxiv$/);
  });
});
