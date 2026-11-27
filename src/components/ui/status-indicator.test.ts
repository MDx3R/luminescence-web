import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("status-indicator", () => {
  it("столбец статуса и спиннер берут токены системы", () => {
    const source = readFileSync(
      path.resolve(process.cwd(), "src/components/ui/status-indicator.tsx"),
      "utf8"
    );
    expect(source).toContain("var(--status)");
    expect(source).toContain("size-[14px]");
    expect(source).toContain("var(--wait-tint)");
    expect(source).toContain("var(--danger-tint)");
    expect(source).toContain("var(--info-tint)");
  });
});
