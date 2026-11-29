import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const rootDir = process.cwd();
const baselinesDir = path.join(rootDir, ".storybook", "baselines");
const srcDir = path.join(rootDir, "src");

function walkFiles(dir: string, suffix: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, suffix));
    } else if (entry.name.endsWith(suffix)) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("baselines contract", () => {
  it("design-system.version is a 40-char lowercase hex commit SHA", () => {
    const version = fs
      .readFileSync(path.join(rootDir, "design-system.version"), "utf8")
      .trim();
    expect(version).toMatch(/^[0-9a-f]{40}$/);
  });

  it("every baseline folder has a matching story and every PNG is referenced in a visual test", () => {
    const storyTitles = new Set<string>();
    for (const file of walkFiles(srcDir, ".stories.tsx")) {
      const content = fs.readFileSync(file, "utf8");
      for (const match of content.matchAll(
        /title:\s*["'](components\/[^"']+)["']/g
      )) {
        if (match[1]) storyTitles.add(match[1]);
      }
    }

    const referencedShots = new Set<string>();
    for (const file of walkFiles(srcDir, ".visual.test.tsx")) {
      const content = fs.readFileSync(file, "utf8");
      for (const match of content.matchAll(
        /["']([A-Z][A-Za-z0-9]*\/[a-z0-9-]+)["']/g
      )) {
        if (match[1]) referencedShots.add(match[1]);
      }
      for (const tpl of content.matchAll(
        /toMatchScreenshot\(\s*`([A-Z][A-Za-z0-9]*)\/\$\{[^}]+\}`\s*\)/g
      )) {
        const prefix = tpl[1];
        if (!prefix) continue;
        for (const row of content.matchAll(/\[\s*["']([^"']+)["']\s*,/g)) {
          if (row[1]) referencedShots.add(`${prefix}/${row[1]}`);
        }
      }
    }

    const componentDirs = fs
      .readdirSync(baselinesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    expect(componentDirs.length).toBeGreaterThan(0);

    for (const name of componentDirs) {
      expect(
        storyTitles.has(`components/${name}`),
        `Missing story with title "components/${name}"`
      ).toBe(true);

      const pngs = fs
        .readdirSync(path.join(baselinesDir, name))
        .filter((f) => f.endsWith(".png"));

      expect(
        pngs.length,
        `Baseline folder "${name}" has no PNGs`
      ).toBeGreaterThan(0);

      for (const png of pngs) {
        const shotId = `${name}/${png.slice(0, -4)}`;
        expect(
          referencedShots.has(shotId),
          `Orphan baseline PNG not referenced by toMatchScreenshot("${shotId}")`
        ).toBe(true);
      }
    }
  });
});
