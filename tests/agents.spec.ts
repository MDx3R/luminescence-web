import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Агенты", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/agents");
    await expect(
      page.getByRole("textbox", { name: "Название агента" })
    ).toBeVisible();
  });

  test("регрессия против эталона артборда MyAgents", async ({ page }) => {
    await expect(page).toHaveScreenshot("MyAgents.png", {
      animations: "disabled",
    });
  });

  test("регрессия против эталона артборда Agents в контексте папки", async ({
    page,
  }) => {
    await page.goto("/agents?folder=ml-coursework&agent=methodologist");
    await expect(
      page.getByRole("textbox", { name: "Название агента" })
    ).toHaveValue("Методолог курса");
    await expect(page).toHaveScreenshot("Agents.png", {
      animations: "disabled",
    });
  });

  test("регрессия против эталона артборда AgentPublish", async ({ page }) => {
    await page.getByRole("button", { name: "Опубликовать" }).click();
    const dialog = page.getByRole("dialog", { name: "Опубликовать агента" });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveScreenshot("AgentPublish.png", {
      animations: "disabled",
    });
  });

  test("диалог публикации переключает доступность и закрывается по Escape", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Опубликовать" }).click();
    const dialog = page.getByRole("dialog", { name: "Опубликовать агента" });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "По ссылке" }).click();
    await expect(
      dialog.getByRole("button", { name: "Опубликовать по ссылке" })
    ).toBeVisible();

    const attachSwitch = dialog.getByRole("switch", {
      name: "Приложить базы знаний",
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

  test("ModelConfig переключает режим Auto и раскрывает параметры генерации", async ({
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
  });

  test("вкладка «Папки» показывает подключённые папки и счётчик памяти", async ({
    page,
  }) => {
    await page.getByRole("tab", { name: /^Папки \(2\)/ }).click();
    await expect(page.getByText("Память: 1 запись")).toBeVisible();
    await expect(page.getByText("Память: 0 записей")).toBeVisible();
  });

  test("локальный агент переносится в «Мои агенты», а общий в папке копируется локально", async ({
    page,
  }) => {
    await page.goto("/agents?folder=ml-coursework&agent=methodologist");
    await expect(page.getByText("Локальный", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Перенести в Мои агенты" }).click();
    await expect(
      page.getByText("Агент перенесён в «Мои агенты»")
    ).toBeVisible();
    await expect(page.getByText("Общий", { exact: true })).toBeVisible();

    await page.goto("/agents?folder=ml-coursework&agent=analyst");
    await expect(
      page.getByRole("button", { name: "Сделать локальную копию" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Сделать локальную копию" }).click();
    await expect(
      page.getByText("Создана локальная копия в папке")
    ).toBeVisible();
    await expect(page.getByText("Локальный", { exact: true })).toBeVisible();
  });

  test("нет нарушений доступности critical и serious", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (item) => item.impact === "critical" || item.impact === "serious"
    );
    expect(blocking).toEqual([]);
  });
});
