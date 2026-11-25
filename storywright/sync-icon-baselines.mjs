/**
 * Эталоны знаков: кадр из Storybook для стори-заглушки,
 * внутри — контур из файла Icons набора с токенами линии.
 */
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { chromium } from "@playwright/test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const iconsDirectory = path.resolve(
  root,
  "../luminescence-design/design-system/project/assets/Icons",
);
const iconBaselines = path.join(root, ".storywright/baselines/components/Icon");
const glyphsPath = path.join(root, "src/components/icon-glyphs.generated.ts");
const clipModule = pathToFileURL(
  path.join(root, "storywright/compute-clip.mjs"),
).href;

const { computeStoryClip } = await import(clipModule);

const glyphSource = readFileSync(glyphsPath, "utf8");
const iconNames = [...glyphSource.matchAll(/^\s+"([^"]+)",/gmu)].map(
  (m) => m[1],
);

const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const storywrightCss = readFileSync(
  path.join(root, ".storybook/storywright.css"),
  "utf8",
);

const strokeBySize = {
  sm: "var(--stroke-12)",
  md: "var(--stroke-16)",
  lg: "var(--stroke-18)",
};

const boxBySize = { sm: 12, md: 16, lg: 18 };
const sizes = ["sm", "md", "lg"];
const fillNames = new Set(["logo-dot", "quick-actions"]);

function stripLicenseComment(source) {
  return source.replace(/^\s*<!--[\s\S]*?-->\s*/u, "").trim();
}

function normalizeInner(raw) {
  const stripped = stripLicenseComment(raw);
  const openEnd = stripped.indexOf(">");
  const closeStart = stripped.lastIndexOf("</svg>");
  let inner = stripped.slice(openEnd + 1, closeStart).trim();
  return inner
    .replace(/#5B5BD6/giu, "var(--accent)")
    .replace(/#8F8FEA/giu, "var(--accent-glow)")
    .replace(/\sstroke="#[^"]*"/gu, ' stroke="currentColor"');
}

function baselinePath(name, size) {
  return path.join(
    iconBaselines,
    `components-icon--${name}-${size}-chromium.png`,
  );
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

await page.emulateMedia({ reducedMotion: "reduce" });
await page.addInitScript(() => {
  Date.now = () => new Date("2026-10-25T11:10:00.000Z").getTime();
});

rmSync(iconBaselines, { recursive: true, force: true });

let count = 0;
for (const name of iconNames) {
  const raw = readFileSync(path.join(iconsDirectory, `${name}.svg`), "utf8");
  const inner = normalizeInner(raw);
  const isFill = fillNames.has(name);

  for (const size of sizes) {
    const box = boxBySize[size];
    const stroke = strokeBySize[size];

    const glyph = isFill
      ? `<svg viewBox="0 0 24 24" width="${box}" height="${box}" class="inline-block shrink-0 text-muted" style="width:${box}px;height:${box}px">${inner}</svg>`
      : `<svg viewBox="0 0 24 24" width="${box}" height="${box}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0 text-muted" style="width:${box}px;height:${box}px">${inner}</svg>`;

    await page.setContent(
      `<!doctype html><html><head><meta charset="utf-8"/><style>${css}${storywrightCss}body{margin:0;background:var(--bg)}#storybook-root{display:inline-block;vertical-align:top}.text-muted{color:var(--muted)}.inline-block{display:inline-block}.shrink-0{flex-shrink:0}.w-fit{width:fit-content}.max-w-full{max-width:100%}.align-top{vertical-align:top}</style></head><body><div id="storybook-root"><div class="inline-block w-fit max-w-full align-top">${glyph}</div></div></body></html>`,
    );
    await page.evaluate(() => document.fonts?.ready);

    const clip = await computeStoryClip(page);
    const target = baselinePath(name, size);
    mkdirSync(path.dirname(target), { recursive: true });
    await page.screenshot({ path: target, clip, animations: "disabled" });
    count++;
  }
}

await browser.close();
console.log(`Эталонов знаков: ${count}`);