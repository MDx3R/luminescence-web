import { describe, expect, it } from "vitest";

import { dismissHomeNews, isHomeNewsDismissed } from "@/features/home/news";

describe("home news", () => {
  it("stays hidden until the page module loads again", () => {
    expect(isHomeNewsDismissed()).toBe(false);
    dismissHomeNews();
    expect(isHomeNewsDismissed()).toBe(true);
  });
});
