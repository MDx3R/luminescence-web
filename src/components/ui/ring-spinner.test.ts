import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("кольцо-лоадер", () => {
  it("берёт обод и дорожку из токенов системы", () => {
    const source = readFileSync(
      path.resolve(process.cwd(), "src/components/ui/ring-spinner.tsx"),
      "utf8"
    );
    expect(source).toContain("var(--spin-border)");
    expect(source).toContain("border-line-control");
    expect(source).not.toContain("accent-ring");
    expect(source).not.toMatch(/border-\[1\.\d+px\]/);
  });
});
