import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Профиль", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/profile");
    await expect(page.getByText("dmitry@example.com")).toBeVisible();
  });

  test("кадр сравнивается с PNG артборда Profile", async ({ page }) => {
    await expect(page).toHaveScreenshot("Profile.png", {
      animations: "disabled",
    });
  });

  test("inline-редактирование имени: Escape отменяет, Enter сохраняет", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Изменить имя" }).click();
    const field = page.getByRole("textbox", { name: "Имя пользователя" });
    await field.fill("Анна");
    await field.press("Escape");
    await expect(
      page.getByText("Дмитрий", { exact: true }).first()
    ).toBeVisible();

    await page.getByRole("button", { name: "Изменить имя" }).click();
    await field.fill("  Анна ");
    await field.press("Enter");
    await expect(page.getByText("Имя сохранено")).toBeVisible();
    await expect(page.getByText("Анна", { exact: true }).first()).toBeVisible();
  });

  test("IconPicker настраивает аватар профиля", async ({ page }) => {
    await page.getByRole("button", { name: "Изменить аватар профиля" }).click();
    const picker = page.getByRole("dialog", { name: "Настройка аватара" });
    await expect(picker).toBeVisible();

    await picker.getByRole("button", { name: "Эмодзи" }).click();
    await expect(
      picker.getByRole("button", { name: "Эмодзи" })
    ).toHaveAttribute("aria-pressed", "true");

    await page.keyboard.press("Escape");
    await expect(picker).toHaveCount(0);
  });

  test("окно тарифов переключает период (−20 %) и оформляет Pro", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Улучшить тариф" }).click();
    const dialog = page.getByRole("dialog", { name: "Тарифы" });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "За год · −20 %" }).click();
    await expect(
      dialog.getByRole("button", { name: "За год · −20 %" })
    ).toHaveAttribute("aria-pressed", "true");

    await dialog.getByRole("button", { name: "Перейти на Pro" }).click();
    await expect(
      page.getByRole("dialog", { name: "Оформление Pro" })
    ).toBeVisible();
    await expect(page.getByText("Скидка за год (20 %)")).toBeVisible();

    await page.getByRole("button", { name: "Перейти к оплате" }).click();
    await expect(page.getByText("Тариф переключён на Pro")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Управлять подпиской" })
    ).toBeVisible();
    await expect(page).toHaveURL(/\/profile$/);
  });

  test("история платежей открывается и отображает проведённую оплату", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "История платежей" }).click();
    const dialog = page.getByRole("dialog", { name: "История платежей" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Платежей пока не было")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    await page.getByRole("button", { name: "Улучшить тариф" }).click();
    await page.getByRole("button", { name: "Перейти на Pro" }).click();
    await page.getByRole("button", { name: "Перейти к оплате" }).click();

    await page.getByRole("button", { name: "История платежей" }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/Pro ·/)).toBeVisible();
    await expect(dialog.getByText("Оплачен")).toBeVisible();
  });

  test("полноширинная активность и вкладки статистики Chart", async ({
    page,
  }) => {
    await expect(
      page.getByRole("region", { name: "Активность" })
    ).toBeVisible();

    const stats = page.getByRole("region", { name: "Статистика" });
    await expect(stats).toBeVisible();

    await stats.getByRole("button", { name: "12 месяцев" }).click();
    await expect(
      stats.getByRole("button", { name: "12 месяцев" })
    ).toHaveAttribute("aria-pressed", "true");

    await stats.getByRole("tab", { name: "Токены" }).click();
    await expect(stats.getByRole("tab", { name: "Токены" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    await stats.getByRole("tab", { name: "Модели и запуски" }).click();
    await expect(
      stats.getByRole("tab", { name: "Модели и запуски" })
    ).toHaveAttribute("aria-selected", "true");
  });

  test("общие настройки и переключатели уведомлений работают", async ({
    page,
  }) => {
    const langSelect = page.getByLabel("Язык интерфейса");
    await langSelect.selectOption("English");
    await expect(langSelect).toHaveValue("English");

    const noticeSwitch = page.getByRole("switch", {
      name: "Уведомлять о конце запуска",
    });
    await expect(noticeSwitch).toHaveAttribute("aria-checked", "false");
    await noticeSwitch.click();
    await expect(noticeSwitch).toHaveAttribute("aria-checked", "true");
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
