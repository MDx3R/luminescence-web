import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./tile.stories";

const composed = composeStories(stories);

const CASES = [
  // Размер xs (18px) с акцентным тоном.
  ["xs-accent", composed.XsAccent],
  // Размер sm (20px) с акцентным тоном.
  ["sm-accent", composed.SmAccent],
  // Размер md (24px) с акцентным тоном.
  ["md-accent", composed.MdAccent],
  // Размер lg (36px) с акцентным тоном.
  ["lg-accent", composed.LgAccent],
  // Размер xl (52px) с акцентным тоном.
  ["xl-accent", composed.XlAccent],
  // Тон success в базовом размере md.
  ["md-success", composed.MdSuccess],
  // Тон info в базовом размере md.
  ["md-info", composed.MdInfo],
  // Тон wait в базовом размере md.
  ["md-wait", composed.MdWait],
  // Плитка папки с иконкой folder в размере md.
  ["md-folder", composed.MdFolder],
  // Плитка с точкой непрочитанного.
  ["md-unread", composed.MdUnread],
  // Плитка расширения PDF (ext).
  ["md-pdf", composed.MdPdf],
  // Плитка расширения DOC (ext).
  ["md-doc", composed.MdDoc],
  // Плитка расширения XLS (ext).
  ["md-xls", composed.MdXls],
] as const;

describe("Tile", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(`Tile/${id}`);
  });
});
