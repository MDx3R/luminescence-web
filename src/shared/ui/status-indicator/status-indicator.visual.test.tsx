import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./status-indicator.stories";

const composed = composeStories(stories);

const CASES = [
  // Новое / непрочитанное — синяя точка 7px внутри слота --status.
  ["new", composed.New],
  // Ждёт ответа пользователя — янтарный круг с вопросом.
  ["waiting", composed.Waiting],
  // Работает — кольцо-лоадер 14px.
  ["working", composed.Working],
  // Готово — зелёная галочка 16px.
  ["done", composed.Done],
  // Ошибка — красный круг с восклицательным знаком.
  ["error", composed.Error],
  // Пауза — серый круг с двумя полосками.
  ["paused", composed.Paused],
  // Метка времени 12:40.
  ["time", composed.Time],
  // Точка ожидания 7px.
  ["dot-wait", composed.DotWait],
  // Точка непрочитанного 7px.
  ["dot-unread", composed.DotUnread],
  // Акцентная точка 7px.
  ["dot-accent", composed.DotAccent],
  // Точка ожидания 7px с обводкой --rail.
  ["dot-wait-ring", composed.DotWaitRing],
] as const;

describe("StatusIndicator", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      `StatusIndicator/${id}`
    );
  });
});
