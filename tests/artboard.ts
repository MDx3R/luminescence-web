import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { expect, type Page } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const CANVAS = "http://127.0.0.1:4720/design/zCCIVZ3Br7hBpSJQDThvWh/";

const FRAME = { width: 1440, height: 900 } as const;

/**
 * Холст рисует артборд во фрейме и сам подставляет рантайм вместо
 * support.js. Файл support.js не пишется: сырой project/*.dc.html
 * остаётся без рантайма и кадр 1440×900 не даёт.
 */
async function captureArtboard(page: Page, file: string): Promise<Buffer> {
  const canvas = await page.context().newPage();
  try {
    await canvas.setViewportSize({ width: 1600, height: 1000 });
    await canvas.goto(CANVAS, { waitUntil: "domcontentloaded" });
    const iframe = canvas.locator(`iframe[title="${file}"]`);
    await iframe.waitFor({ state: "attached" });
    await canvas
      .frameLocator(`iframe[title="${file}"]`)
      .locator("body")
      .waitFor();
    await canvas.evaluate((title) => {
      const node = document.querySelector(`iframe[title="${title}"]`);
      if (!(node instanceof HTMLElement)) {
        throw new Error(`нет фрейма ${title}`);
      }
      let layer = node.parentElement;
      while (layer && getComputedStyle(layer).transform === "none") {
        layer = layer.parentElement;
      }
      if (!layer) throw new Error(`нет слоя масштаба у ${title}`);
      let x = 0;
      let y = 0;
      let current: HTMLElement | null = node;
      while (current && current !== layer) {
        x += current.offsetLeft;
        y += current.offsetTop;
        const next: Element | null = current.offsetParent;
        if (!(next instanceof HTMLElement)) break;
        current = next;
      }
      // Холст держит все артборды в одном scale. Сдвигаем слой так,
      // чтобы этот артборд встал в 1440×900 без масштаба.
      layer.style.transform = `translate(${-x}px, ${-y}px)`;
      let parent = node.parentElement;
      while (parent) {
        parent.style.overflow = "visible";
        parent = parent.parentElement;
      }
      const keep = new Set<Node>();
      let ancestor: HTMLElement | null = node;
      while (ancestor) {
        keep.add(ancestor);
        ancestor = ancestor.parentElement;
      }
      for (const el of document.body.querySelectorAll("*")) {
        if (keep.has(el) || el.contains(node)) continue;
        if (el instanceof HTMLElement) el.style.visibility = "hidden";
      }
    }, file);
    return await canvas
      .frameLocator(`iframe[title="${file}"]`)
      .locator("html")
      .screenshot({ animations: "disabled" });
  } finally {
    await canvas.close();
  }
}

/** Живая страница и артборд в 1440×900, оба кадра и diff в test-results. */
export async function compareWithArtboard(
  page: Page,
  options: { pageName: string; file: string }
): Promise<void> {
  const live = await page.screenshot({
    animations: "disabled",
    clip: { x: 0, y: 0, ...FRAME },
  });
  const artboard = await captureArtboard(page, options.file);
  const dir = path.resolve(process.cwd(), "test-results", options.pageName);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "live.png"), live);
  writeFileSync(path.join(dir, "artboard.png"), artboard);

  const livePng = PNG.sync.read(live);
  const boardPng = PNG.sync.read(artboard);
  expect(livePng.width).toBe(FRAME.width);
  expect(livePng.height).toBe(FRAME.height);
  expect(boardPng.width).toBe(FRAME.width);
  expect(boardPng.height).toBe(FRAME.height);

  const diff = new PNG({ width: FRAME.width, height: FRAME.height });
  const mismatched = pixelmatch(
    livePng.data,
    boardPng.data,
    diff.data,
    FRAME.width,
    FRAME.height,
    { threshold: 0 }
  );
  writeFileSync(path.join(dir, "diff.png"), PNG.sync.write(diff));
  expect(mismatched).toBe(0);
}
