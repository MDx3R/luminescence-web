import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("status-indicator", () => {
  it("столбец статуса и точки берут токены системы", () => {
    const source = readFileSync(
      path.resolve(
        process.cwd(),
        "src/shared/ui/status-indicator/status-indicator.tsx"
      ),
      "utf8"
    );
    expect(source).toContain("var(--status)");
    expect(source).toContain("var(--dot-size)");
    expect(source).toContain("var(--wait-tint)");
    expect(source).toContain("var(--danger-tint)");
    expect(source).toContain("var(--muted)");
  });
});
