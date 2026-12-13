import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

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
  it("не зашивает заливку цветом мимо токена", () => {
    const iconSource = readFileSync(
      path.resolve(process.cwd(), "src/shared/ui/icon/icon.tsx"),
      "utf8"
    );
    const glyphSource = readFileSync(
      path.resolve(process.cwd(), "src/shared/ui/icon/icon-glyphs.ts"),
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
