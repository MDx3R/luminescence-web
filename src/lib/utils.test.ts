import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("keeps a theme font size next to a text color", () => {
    expect(cn("text-caption", "text-foreground")).toBe(
      "text-caption text-foreground"
    );
  });

  it("still resolves conflicting font sizes", () => {
    expect(cn("text-caption", "text-heading")).toBe("text-heading");
  });

  it("даёт тени выбора аватара победить тень окна", () => {
    expect(cn("shadow-dialog", "shadow-popover")).toBe("shadow-popover");
  });
});
