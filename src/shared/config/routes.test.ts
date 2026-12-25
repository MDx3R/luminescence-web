import { describe, expect, it } from "vitest";

import {
  isAuthPath,
  isFolderPath,
  isHomePath,
  parseScreen,
  routes,
} from "@/shared/config/routes";

describe("route helpers", () => {
  it("matches only the home, auth, and folder screens", () => {
    expect(isHomePath("/")).toBe(true);
    expect(isHomePath("/agents")).toBe(false);
    expect(isAuthPath(routes.auth)).toBe(true);
    expect(isFolderPath(routes.folder("ml-coursework"))).toBe(true);
    expect(isFolderPath("/chats/c1")).toBe(false);
  });
});

describe("parseScreen", () => {
  it("names the entity open at the path", () => {
    expect(parseScreen("/folders/ml-coursework")).toEqual({
      screen: "folder",
      id: "ml-coursework",
    });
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
