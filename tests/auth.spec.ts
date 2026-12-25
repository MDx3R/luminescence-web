import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("MvpAuth — вход и регистрация", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/auth");
  });

  test("регрессия против эталона артборда MvpAuth", async ({ page }) => {
    await expect(page).toHaveScreenshot("MvpAuth.png", {
      maxDiffPixelRatio: 0.005,
      animations: "disabled",
    });
  });

  test("доступность axe-core без нарушений", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("валидация, переключение видимости пароля и вход в рабочую среду", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Войти", exact: true }).click();
    await expect(page.getByText("Введите пароль для входа")).toBeVisible();

    const passwordInput = page.getByRole("textbox", { name: "Пароль" });
    await expect(passwordInput).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Показать пароль" }).click();
    await expect(passwordInput).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Скрыть пароль" }).click();
    await expect(passwordInput).toHaveAttribute("type", "password");

    await passwordInput.fill("secret123");
    await page.getByRole("button", { name: "Войти", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("переключение на регистрацию и проверка длины пароля", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Регистрация" }).click();
    await expect(page.getByLabel("Имя")).toBeVisible();
    await page.getByLabel("Имя").fill("Дмитрий Соколов");
    await page.getByRole("textbox", { name: "Пароль" }).fill("12345");
    await page.getByRole("button", { name: "Создать аккаунт" }).click();
    await expect(
      page.getByText("Пароль должен содержать минимум 8 символов")
    ).toBeVisible();

    await page.getByRole("textbox", { name: "Пароль" }).fill("12345678");
    await page.getByRole("button", { name: "Создать аккаунт" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
