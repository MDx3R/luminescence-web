import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Дата из Profile.dc.html@37f6649 (`new Date(2026, 10, 3)`): фиксируем часы
// браузера в тестах, чтобы теплокарта и 30-дневный график совпадали с артбордом.
const PROFILE_ARTBOARD_DATE = new Date("2026-11-03T12:00:00+03:00");

test.describe("Профиль", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: PROFILE_ARTBOARD_DATE });
    await page.goto("/profile");
    await expect(page.getByText("dmitry@example.com")).toBeVisible();
    await expect(page.getByText("426 действий за год")).toBeVisible();
  });

  test("кадр сравнивается с PNG артборда Profile", async ({ page }) => {
    await expect(page).toHaveScreenshot("Profile.png", {
      animations: "disabled",
    });
  });

  test("геометрия и структура соответствуют Profile.dc.html@37f6649", async ({
    page,
  }) => {
    const rail = page.getByRole("navigation", { name: "Основные разделы" });
    const railBox = await rail.boundingBox();
    expect(railBox?.width).toBe(48);

    await expect(page.locator("header")).toHaveCount(0);

    const asides = page.locator("aside");
    await expect(asides).toHaveCount(1);

    const profileAside = page.getByRole("complementary", { name: "Профиль" });
    const asideBox = await profileAside.boundingBox();
    expect(asideBox?.width).toBe(272);

    const avatarButton = profileAside
      .getByRole("button", { name: "Сменить аватар" })
      .first();
    const heading = profileAside.getByRole("heading", {
      level: 1,
      name: "Дмитрий",
    });
    const avatarBox = await avatarButton.boundingBox();
    const headingBox = await heading.boundingBox();
    expect(avatarBox).not.toBeNull();
    expect(headingBox).not.toBeNull();
    expect((avatarBox?.y ?? 0) + (avatarBox?.height ?? 0)).toBeLessThan(
      headingBox?.y ?? 0
    );

    const headingFontSize = await heading.evaluate(
      (node) => window.getComputedStyle(node).fontSize
    );
    expect(headingFontSize).toBe("26px");

    await expect(profileAside.getByText("Free", { exact: true })).toBeVisible();
    await expect(profileAside.getByText("FREE", { exact: true })).toHaveCount(
      0
    );

    await expect(
      profileAside.getByText("Подписка", { exact: true })
    ).toHaveCount(0);
    await expect(
      profileAside.getByText("Уведомления", { exact: true })
    ).toHaveCount(0);
    await expect(
      profileAside.getByRole("button", { name: "История платежей" })
    ).toHaveCount(0);

    const stats = page.getByRole("region", { name: "Статистика" });
    await expect(stats.getByRole("tab")).toHaveCount(0);
    await expect(stats.getByText("2,26 млн", { exact: true })).toBeVisible();
    await expect(stats.getByText("По агентам", { exact: true })).toBeVisible();
    await expect(stats.getByText("По моделям", { exact: true })).toBeVisible();
    await expect(
      stats.getByText("69 запусков за 30 дней", { exact: true })
    ).toBeVisible();
  });

  test("inline-редактирование имени: Escape отменяет, Enter сохраняет", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Изменить имя" }).click();
    const field = page.getByRole("textbox", { name: "Имя" });
    await field.fill("Анна");
    await field.press("Escape");
    await expect(
      page.getByRole("heading", { level: 1, name: "Дмитрий" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Изменить имя" }).click();
    await field.fill("  Анна ");
    await field.press("Enter");
    await expect(page.getByText("Имя сохранено")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Анна" })
    ).toBeVisible();
  });

  test("IconPicker настраивает аватар профиля", async ({ page }) => {
    await page.getByRole("button", { name: "Сменить аватар" }).first().click();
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

  test("история платежей открывается из диалога тарифов и показывает оплату", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Улучшить тариф" }).click();
    await page.getByRole("button", { name: "История платежей" }).click();
    const dialog = page.getByRole("dialog", { name: "История платежей" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Платежей пока не было")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    await page.getByRole("button", { name: "Улучшить тариф" }).click();
    await page.getByRole("button", { name: "Перейти на Pro" }).click();
    await page.getByRole("button", { name: "Перейти к оплате" }).click();

    await page.getByRole("button", { name: "Управлять подпиской" }).click();
    await page.getByRole("button", { name: "История платежей" }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/Pro ·/)).toBeVisible();
    await expect(dialog.getByText("Оплачен")).toBeVisible();
  });

  test("переключатель периода статистики обновляет графики без вкладок", async ({
    page,
  }) => {
    await expect(
      page.getByRole("region", { name: "Активность" })
    ).toBeVisible();

    const stats = page.getByRole("region", { name: "Статистика" });
    await expect(stats).toBeVisible();
    await expect(stats.getByText("2,26 млн за 30 дней").first()).toBeVisible();

    await stats.getByRole("button", { name: "12 месяцев" }).click();
    await expect(
      stats.getByRole("button", { name: "12 месяцев" })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(stats.getByText(/за 12 месяцев/).first()).toBeVisible();
  });

  test("общие настройки и переключатели уведомлений работают", async ({
    page,
  }) => {
    const langTrigger = page.getByRole("button", {
      name: /^Язык интерфейса/,
    });
    await expect(langTrigger).toContainText("Русский");
    await langTrigger.click();
    await page.getByRole("menuitemradio", { name: "English" }).click();
    await expect(langTrigger).toContainText("English");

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
