import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Правки агента", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/documents/chapter-1");
  });

  test("совпадает с артбордом 1440×900", async ({ page }) => {
    await expect(page).toHaveScreenshot("Edits.png", {
      animations: "disabled",
    });
  });

  test("принятая правка сменяется следующей, «Отменить» её возвращает", async ({
    page,
  }) => {
    const editor = page.getByRole("region", { name: "Редактор документа" });
    await expect(editor.getByText("1 из 4")).toBeVisible();
    await editor.getByRole("button", { name: "Принять правку" }).click();
    await expect(page.getByText("Правка принята")).toBeVisible();
    await expect(editor.getByText("1 из 3")).toBeVisible();
    await expect(
      editor.getByText("уверенно пишут связный текст")
    ).toBeVisible();
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(editor.getByText("1 из 4")).toBeVisible();
  });

  test("стрелка переходит к следующей правке", async ({ page }) => {
    const editor = page.getByRole("region", { name: "Редактор документа" });
    await editor.getByRole("button", { name: "Следующая правка" }).click();
    await expect(editor.getByText("2 из 4")).toBeVisible();
  });

  test("глаз прячет зачёркнутое и возвращает пометки", async ({ page }) => {
    const editor = page.getByRole("region", { name: "Редактор документа" });
    await editor.getByRole("button", { name: "Показать без пометок" }).click();
    await expect(
      editor.getByRole("button", { name: "Показать пометки" })
    ).toBeVisible();
    await expect(editor.locator("del")).toHaveCount(0);
    await editor.getByRole("button", { name: "Показать пометки" }).click();
    await expect(editor.locator("del").first()).toBeVisible();
  });

  test("«Принять все» проверяет файл и предлагает следующий", async ({
    page,
  }) => {
    const editor = page.getByRole("region", { name: "Редактор документа" });
    await editor.getByRole("button", { name: "Принять все" }).click();
    await expect(page.getByText("Принято 4 правки")).toBeVisible();
    await expect(editor.getByText("Файл проверен")).toBeVisible();
    await editor.getByRole("button", { name: "Следующий файл" }).click();
    await expect(
      page.getByText("Откроются «Заметки к теме»: 1 правка, тот же островок")
    ).toBeVisible();
  });

  test("строка над полем раскрывает файлы и принимает их все", async ({
    page,
  }) => {
    const chat = page.getByRole("complementary", { name: "Чат папки" });
    const files = chat.getByRole("button", { name: "2 файла" });
    await files.click();
    await expect(
      chat.getByRole("button", {
        name: "Главы/Глава 1. Обзор литературы.md 4 правки",
      })
    ).toBeVisible();
    await expect(
      chat.getByRole("button", { name: "Заметки к теме.md 1 правка" })
    ).toBeVisible();
    await chat.getByRole("button", { name: "Принять все" }).click();
    await expect(page.getByText("Принято 5 правок в 2 файлах")).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Редактор документа" })
        .getByRole("button", { name: /Оркестратор папки/ })
    ).toBeVisible();
    await expect(chat.getByText("+3")).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
