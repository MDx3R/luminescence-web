import { describe, expect, it } from "vitest";

import {
  INITIAL_AVATAR,
  avatarEmojiSelected,
  avatarGlyphSelected,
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

  it("не закрашивает запасные знак и эмодзи, пока по ним не щёлкнули", () => {
    expect(avatarGlyphSelected(INITIAL_AVATAR, "book")).toBe(false);
    expect(avatarEmojiSelected(INITIAL_AVATAR, "📚")).toBe(false);
    expect(
      avatarGlyphSelected({ ...INITIAL_AVATAR, glyphPicked: true }, "book")
    ).toBe(true);
    expect(
      avatarEmojiSelected(
        { ...INITIAL_AVATAR, emojiPicked: true, emoji: "🧪" },
        "🧪"
      )
    ).toBe(true);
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
