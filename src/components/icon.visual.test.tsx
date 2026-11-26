import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/icon.stories";

const composed = composeStories(stories);

const CASES = [
  // Иконка папки 18px (stroke-18) рядом с заголовком ui-title (16px).
  ["18-ui-title-folder", composed.Icon18UiTitleFolder],
  // Иконка папки 16px (stroke-16) рядом со строкой ui-row (14px).
  ["16-ui-row-folder", composed.Icon16UiRowFolder],
  // Иконка шеврона 12px (stroke-12) в чипе с подписью 12px.
  ["12-chip-more", composed.Icon12ChipMore],
  // Плитка 18px с буквой (ui-xs) и подписью 12px в чипе.
  ["18-chip-12-analyst", composed.Tile18Chip12Analyst],
  // Плитка 18px с буквой и подписью 14px в строке списка.
  ["18-row-14-analyst", composed.Tile18Row14Analyst],
  // Плитка 18px с буквой и подписью 16px в хлебных крошках/пути.
  ["18-path-16-analyst", composed.Tile18Path16Analyst],
  // Плитка 24px с иконкой папки 16px (stroke-16) и подписью 14px.
  ["24-row-14-folder", composed.Tile24Row14Folder],
  // Плитка 52px с иконкой папки 26px и заголовком 16px.
  ["52-page-16-folder", composed.Tile52Page16Folder],
  // Плитка агента 24px с двухстрочной подписью (имя + роль).
  ["24-name-caption-agent", composed.Tile24NameCaptionAgent],
  // Плитка папки 24px в строке списка с подписью и мета-строкой.
  ["24-list", composed.Tile24List],
] as const;

describe("Icon", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(`Icon/${id}`);
  });
});
