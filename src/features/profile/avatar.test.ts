import { describe, expect, it } from "vitest";

import {
  INITIAL_AVATAR,
  avatarLetters,
  avatarWithoutPhoto,
} from "@/features/profile/avatar";

describe("буквы аватара", () => {
  it("поднимает регистр буквы, взятой из имени", () => {
    expect(avatarLetters(INITIAL_AVATAR, "анна")).toBe("А");
  });

  it("хранит регистр букв, набранных в поле", () => {
    expect(avatarLetters({ ...INITIAL_AVATAR, letter: "ab" }, "Анна")).toBe(
      "ab"
    );
  });

  it("убирает только фото и оставляет набранные буквы", () => {
    expect(
      avatarWithoutPhoto({
        ...INITIAL_AVATAR,
        kind: "photo",
        photo: true,
        letter: "ab",
      })
    ).toMatchObject({ kind: "letter", photo: false, letter: "ab" });
  });
});
