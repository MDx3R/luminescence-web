import { expect, test } from "@playwright/test";

test.describe("Сквозной пользовательский путь 7-экранного MVP", () => {
  test("MvpAuth → MvpHome → MvpFolder → MvpWorkspace → MvpChat → MvpAgents → MvpSources → Выход в MvpAuth", async ({
    page,
  }) => {
    // 1. MvpAuth
    await page.goto("/auth");
    await page.getByRole("textbox", { name: "Пароль" }).fill("secret123");
    await page.getByRole("button", { name: "Войти", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);

    // 2. MvpHome → MvpChat
    await page
      .getByRole("region", { name: "Недавнее" })
      .getByRole("button")
      .first()
      .click();
    await expect(page).toHaveURL(/\/chats\//);

    // 3. MvpFolder → MvpWorkspace
    await page.goto("/folders/ml-coursework");
    await page
      .getByLabel("Содержимое папки")
      .getByRole("button", { name: /Глава 1/ })
      .click();
    await expect(page).toHaveURL(/\/documents\/chapter-1$/);

    // 4. MvpWorkspace → MvpAgents
    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    await rail.getByRole("button", { name: "Мои агенты" }).click();
    await expect(page).toHaveURL(/\/agents$/);

    // 5. MvpAgents → MvpSources
    await rail.getByRole("button", { name: "Источники" }).click();
    await expect(page).toHaveURL(/\/sources\//);

    // 6. Выход → MvpAuth
    await rail.getByRole("button", { name: "Аккаунт" }).click();
    await page.getByRole("menuitem", { name: "Выйти" }).click();
    await expect(page).toHaveURL(/\/auth$/);
  });
});
