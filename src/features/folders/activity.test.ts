import { describe, expect, it } from "vitest";

import { chatActivityLabel } from "@/features/folders/activity";
import { DEMO_NOW } from "@/lib/clock";

const at = "2026-10-21T18:00:00+03:00";

describe("chatActivityLabel", () => {
  it("shows how long ago a chat was active", () => {
    expect(
      chatActivityLabel(
        { kind: "chat", id: "c", name: "Чат", lastActivityAt: at },
        DEMO_NOW
      )
    ).toBe("3 дня");
  });

  it("has no label for a chat without activity", () => {
    expect(
      chatActivityLabel({ kind: "chat", id: "n", name: "Новый" }, DEMO_NOW)
    ).toBeNull();
  });
});
