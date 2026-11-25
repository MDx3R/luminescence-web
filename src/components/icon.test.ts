import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { iconNames } from "@/components/icon";
import { designSystemIconNames } from "@/components/icon-names";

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

const sortIconNames = (names: readonly string[]) =>
  [...names].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

describe("набор знаков", () => {
  it("совпадает со снимком имён Icons дизайн-системы", () => {
    expect(designSystemIconNames).toHaveLength(99);
    expect(sortIconNames(iconNames)).toEqual(sortIconNames(designSystemIconNames));
  });

  it("не зашивает заливку цветом мимо токена", () => {
    const source = readFileSync(
      path.resolve(process.cwd(), "src/components/icon.tsx"),
      "utf8"
    );
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}/);
    expect(source).toContain("var(--accent)");
    expect(source).toContain("var(--accent-glow)");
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