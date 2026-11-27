import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/tile.stories";

const composed = composeStories(stories);

const CASES = [
  // Мелкая плитка 18px: проверяет радиус check (5px), кегль ui-xs (10.5px) и выравнивание буквы.
  ["18-accent", composed.Size18Accent],
  // Основная плитка 36px: проверяет размер row-h (36px), радиус 10px и типографику.
  ["36-accent", composed.Size36Accent],
  // Крупная плитка 52px: проверяет токен --radius-xl (14px) и масштаб буквы 22px.
  ["52-accent", composed.Size52Accent],
  // Плитка с иконкой папки: проверяет вложение SVG (18px) и заливку fill/muted.
  ["36-folder", composed.Size36Folder],
  // Плитка с индикатором непрочитанного: проверяет позиционирование и обводку точки wait.
  ["36-unread", composed.Size36Unread],
  // Контрастный цветовой вариант (info/info-tint): проверяет передачу цветовых токенов.
  ["36-info", composed.Size36Info],
] as const;

describe("Tile", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(`Tile/${id}`);
  });
});
