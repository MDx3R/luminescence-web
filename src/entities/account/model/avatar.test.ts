import { describe, expect, it } from "vitest";

import {
  AVATAR_GLYPHS,
  AVATAR_GLYPH_ICON,
  AVATAR_HUES,
  INITIAL_AVATAR,
  SAMPLE_USER_AVATAR_URL,
  avatarEmojiSelected,
  avatarGlyphSelected,
  avatarHue,
  avatarLetters,
  avatarPhotoSrc,
  avatarWithPhoto,
  avatarWithoutPhoto,
  type GlyphId,
} from "@/entities/account/model/avatar";

describe("account avatar model", () => {
  it("falls back to the uppercase initial of the user name when no letters are typed", () => {
    expect(avatarLetters(INITIAL_AVATAR, "дмитрий")).toBe("Д");
    expect(avatarLetters(INITIAL_AVATAR, "  ")).toBe("Д");
  });

  it("trims custom letters to at most two characters", () => {
    expect(avatarLetters({ ...INITIAL_AVATAR, letter: "АБВ" }, "Дмитрий")).toBe(
      "АБ"
    );
  });

  it("highlights a glyph or emoji only after explicit selection", () => {
    expect(avatarGlyphSelected(INITIAL_AVATAR, "book")).toBe(false);
    expect(
      avatarGlyphSelected({ ...INITIAL_AVATAR, glyphPicked: true }, "book")
    ).toBe(true);
    expect(avatarEmojiSelected(INITIAL_AVATAR, "📚")).toBe(false);
    expect(
      avatarEmojiSelected({ ...INITIAL_AVATAR, emojiPicked: true }, "📚")
    ).toBe(true);
  });

  it("maps every avatar glyph including leaf and talk to a design-system icon", () => {
    const ids = Object.keys(AVATAR_GLYPHS) as GlyphId[];
    expect(ids).toHaveLength(24);
    for (const id of ids) {
      expect(typeof AVATAR_GLYPH_ICON[id]).toBe("string");
      expect(AVATAR_GLYPH_ICON[id].length).toBeGreaterThan(0);
    }
    expect(AVATAR_GLYPH_ICON.leaf).toBe("leaf");
    expect(AVATAR_GLYPH_ICON.talk).toBe("comment");
  });

  it("enables sample-user.svg photo and removes it without wiping typed letters", () => {
    const withLetters = { ...INITIAL_AVATAR, letter: "ДА" };
    const withPhoto = avatarWithPhoto(withLetters);

    expect(withPhoto.kind).toBe("photo");
    expect(withPhoto.photo).toBe(true);
    expect(avatarPhotoSrc(withPhoto)).toBe(SAMPLE_USER_AVATAR_URL);

    const cleared = avatarWithoutPhoto(withPhoto);
    expect(cleared.kind).toBe("letter");
    expect(cleared.photo).toBe(false);
    expect(cleared.letter).toBe("ДА");
    expect(avatarPhotoSrc(cleared)).toBeNull();
  });

  it("falls back to the first swatch when hue index is out of range", () => {
    expect(avatarHue({ ...INITIAL_AVATAR, hue: 99 })).toEqual(AVATAR_HUES[0]);
    expect(avatarHue({ ...INITIAL_AVATAR, hue: 3 })).toEqual(AVATAR_HUES[3]);
  });
});
