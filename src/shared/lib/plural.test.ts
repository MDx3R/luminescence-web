import { describe, expect, it } from "vitest";

import { formatCount, pluralize } from "@/shared/lib/plural";

const AGENT = ["агент", "агента", "агентов"] as const;

describe("pluralize", () => {
  it.each([
    [1, "агент"],
    [2, "агента"],
    [4, "агента"],
    [5, "агентов"],
    [11, "агентов"],
    [12, "агентов"],
    [14, "агентов"],
    [21, "агент"],
    [22, "агента"],
    [111, "агентов"],
    [0, "агентов"],
  ])("%i → %s", (count, expected) => {
    expect(pluralize(count, AGENT)).toBe(expected);
  });

  it("formats the number with the word", () => {
    expect(formatCount(3, AGENT)).toBe("3 агента");
  });
});
