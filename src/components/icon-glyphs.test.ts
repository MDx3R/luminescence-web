import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { strokeGlyphInners, iconNames } from "@/components/icon-glyphs.generated";

describe("контуры знаков", () => {
  it("совпадают со снимком scripts/generate-icon-glyphs.mjs", () => {
    const script = path.resolve(
      process.cwd(),
      "scripts/generate-icon-glyphs.mjs",
    );
    const before = readFileSync(
      path.resolve(process.cwd(), "src/components/icon-glyphs.generated.ts"),
      "utf8",
    );
    execSync(`node "${script}"`, { stdio: "pipe" });
    const after = readFileSync(
      path.resolve(process.cwd(), "src/components/icon-glyphs.generated.ts"),
      "utf8",
    );
    expect(after).toBe(before);
  });

  it("закрывает все имена набора, кроме заливки", () => {
    const strokeNames = iconNames.filter(
      (name) => name !== "logo-dot" && name !== "quick-actions",
    );
    for (const name of strokeNames) {
      expect(strokeGlyphInners[name]?.length).toBeGreaterThan(0);
    }
  });
});