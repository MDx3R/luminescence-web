import { describe, expect, it } from "vitest";

import { isHomePath, parseScreen } from "@/shared/config/routes";

describe("isHomePath", () => {
  it("matches only the home screen", () => {
    expect(isHomePath("/")).toBe(true);
    expect(isHomePath("/library")).toBe(false);
  });
});

describe("parseScreen", () => {
  it("names the entity open at the path", () => {
    expect(parseScreen("/chats/topic-choice")).toEqual({
      screen: "chat",
      id: "topic-choice",
    });
    expect(parseScreen("/documents/chapter-1")).toEqual({
      screen: "document",
      id: "chapter-1",
    });
  });

  it("ignores screens without an entity", () => {
    expect(parseScreen("/library")).toBeNull();
    expect(parseScreen("/")).toBeNull();
    expect(parseScreen("/chats/a/b")).toBeNull();
    expect(parseScreen("/toString/x")).toBeNull();
  });
});
