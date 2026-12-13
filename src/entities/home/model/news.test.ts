import { beforeEach, describe, expect, it } from "vitest";

import {
  dismissHomeNews,
  isHomeNewsDismissed,
  resetHomeNews,
  useHomeNewsStore,
} from "@/entities/home/model/news";

describe("home news pill state", () => {
  beforeEach(() => {
    resetHomeNews();
  });

  it("starts visible, persists dismissal in store, and can be reset", () => {
    expect(isHomeNewsDismissed()).toBe(false);
    expect(useHomeNewsStore.getState().dismissed).toBe(false);

    dismissHomeNews();
    expect(isHomeNewsDismissed()).toBe(true);
    expect(useHomeNewsStore.getState().dismissed).toBe(true);

    resetHomeNews();
    expect(isHomeNewsDismissed()).toBe(false);
  });
});
