import { describe, expect, it } from "vitest";

import { toastDuration } from "@/shared/model/toast";

describe("длительность уведомления", () => {
  it("держит тост профиля 2,6 с, а с отменой — 6 с", () => {
    expect(toastDuration("bottom", false)).toBe(2600);
    expect(toastDuration("bottom", true)).toBe(6000);
  });

  it("оставляет остальные тосты сверху на 2,8 с", () => {
    expect(toastDuration("top", false)).toBe(2800);
    expect(toastDuration("top", true)).toBe(2800);
  });
});
