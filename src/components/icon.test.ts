import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { iconNames } from "@/components/icon-glyphs.generated";

const iconsDirectory = path.resolve(
  process.cwd(),
  "../luminescence-design/design-system/project/assets/Icons"
);

function sourceFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const file = path.join(dir, entry);
    if (statSync(file).isDirectory()) {
      if (entry === "node_modules") continue;
      found.push(...sourceFiles(file));
      continue;
    }
    if (file.endsWith(".ts") || file.endsWith(".tsx")) found.push(file);
  }
  return found;
}

describe("набор знаков", () => {
  it("резолвит каждое имя в файл Icons", () => {
    for (const name of iconNames) {
      const file = path.join(iconsDirectory, `${name}.svg`);
      expect(path.basename(file)).toBe(`${name}.svg`);
      expect(existsSync(file)).toBe(true);
    }
  });

  it("не содержит имени вне файлов Icons", () => {
    const files = readdirSync(iconsDirectory)
      .filter((entry) => entry.endsWith(".svg"))
      .map((entry) => entry.slice(0, -".svg".length))
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    expect([...iconNames].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))).toEqual(
      files
    );
  });

  it("не зашивает заливку цветом мимо токена", () => {
    const iconSource = readFileSync(
      path.resolve(process.cwd(), "src/components/icon.tsx"),
      "utf8"
    );
    const glyphSource = readFileSync(
      path.resolve(process.cwd(), "src/components/icon-glyphs.generated.ts"),
      "utf8"
    );
    expect(iconSource).not.toMatch(/#[0-9A-Fa-f]{3,8}/);
    expect(glyphSource).not.toMatch(/#[0-9A-Fa-f]{3,8}/);
    expect(glyphSource).toContain("var(--accent)");
    expect(glyphSource).toContain("var(--accent-glow)");
  });

  it("не импортирует lucide-react вне компонента знака", () => {
    const root = path.resolve(process.cwd(), "src");
    const offenders = sourceFiles(root).filter((file) => {
      if (file.endsWith(`${path.sep}icon.tsx`)) return false;
      if (file.endsWith(".test.ts")) return false;
      const source = readFileSync(file, "utf8");
      return source.includes('from "lucide-react"');
    });
    expect(offenders).toEqual([]);
  });
});
