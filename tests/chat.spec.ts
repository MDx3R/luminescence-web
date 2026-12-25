import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("MvpChat — самостоятельный чат", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/chats/chat-gost-arxiv");
  });

  test("регрессия против эталона артборда MvpChat", async ({ page }) => {
    await expect(page).toHaveScreenshot("MvpChat.png", {
      maxDiffPixelRatio: 0.005,
      animations: "disabled",
    });
  });

  test("доступность axe-core без нарушений", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("настройки скрыты по умолчанию, нет микрофона, отправка сообщения работает", async ({
    page,
  }) => {
    await expect(
      page.getByRole("complementary", { name: "Настройки чата" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Голосовой ввод" })
    ).toHaveCount(0);

    const input = page.getByLabel("Сообщение агенту");
    await input.fill("Проверь библиографическую запись");
    await page.getByRole("button", { name: "Отправить" }).click();
    await expect(
      page.getByText("Проверь библиографическую запись")
    ).toBeVisible();
  });
});
