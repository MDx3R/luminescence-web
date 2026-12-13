import { describe, expect, it } from "vitest";

import { cn } from "@/shared/lib/utils";

describe("cn", () => {
  it("keeps a theme font size next to a text color", () => {
    expect(cn("text-caption", "text-foreground")).toBe(
      "text-caption text-foreground"
    );
  });

  it("still resolves conflicting font sizes", () => {
    expect(cn("text-caption", "text-heading")).toBe("text-heading");
  });

  it("доводит кегль токена до класса рядом с цветом", () => {
    expect(cn("text-ui", "text-background", "text-ui-row", "text-on-ink")).toBe(
      "text-ui-row text-on-ink"
    );
    expect(
      cn(
        "h-seg-h text-muted-foreground px-2 text-ui-meta",
        "bg-surface text-ink"
      )
    ).toBe("h-seg-h px-2 text-ui-meta bg-surface text-ink");
  });

  it("даёт тени выбора аватара победить тень окна", () => {
    expect(cn("shadow-dialog", "shadow-popover")).toBe("shadow-popover");
    expect(cn("shadow-dialog", "shadow-pop")).toBe("shadow-pop");
  });
});
