export type AvatarKind = "letter" | "glyph" | "emoji" | "photo";

export type AvatarHue = { label: string; color: string; tint: string };

/** Цвета иконки профиля из макета. Индиго совпадает с accent / accent-soft. */
export const AVATAR_HUES: readonly AvatarHue[] = [
  { label: "Индиго", color: "#5B5BD6", tint: "#EEEEFB" },
  { label: "Бирюзовый", color: "#0E7490", tint: "#E0F2F7" },
  { label: "Зелёный", color: "#15803D", tint: "#E7F6EC" },
  { label: "Янтарный", color: "#B45309", tint: "#FEF3E2" },
  { label: "Терракота", color: "#C2410C", tint: "#FBEFE7" },
  { label: "Малиновый", color: "#BE185D", tint: "#FCE7F3" },
  { label: "Фиолетовый", color: "#7C3AED", tint: "#F3E8FF" },
  { label: "Графит", color: "#475569", tint: "#EEF0F3" },
];

export const AVATAR_EMOJIS = [
  "📚",
  "🧪",
  "🧠",
  "✍️",
  "📊",
  "🔍",
  "🎓",
  "⚖️",
  "🧭",
  "💡",
  "🛠️",
  "🌍",
  "📝",
  "🗂️",
  "🎯",
  "🔬",
  "🤖",
  "🦉",
  "🌱",
  "⭐",
  "🚀",
  "🎨",
  "🧩",
  "☕",
] as const;

export const AVATAR_GLYPHS = {
  book: [
    "Литература",
    "M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
  ],
  shield: [
    "Проверка",
    "M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z M9 12l2 2 4-4",
  ],
  compass: [
    "Метод",
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M15.5 8.5l-2 5-5 2 2-5z",
  ],
  flask: [
    "Эксперимент",
    "M9.5 3h5 M10.5 3v6L5.3 18a2 2 0 0 0 1.7 3h10a2 2 0 0 0 1.7-3l-5.2-9V3 M7.5 15h9",
  ],
  pen: ["Текст", "M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4"],
  chart: ["Данные", "M4 20h16 M7 16v-5 M12 16V7 M17 16v-8"],
  globe: [
    "Интернет",
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c2.4 2.5 3.5 5.5 3.5 9s-1.1 6.5-3.5 9c-2.4-2.5-3.5-5.5-3.5-9s1.1-6.5 3.5-9z",
  ],
  code: ["Код", "M8 8l-4 4 4 4 M16 8l4 4-4 4 M13.5 5l-3 14"],
  lang: [
    "Перевод",
    "M4 5h9 M8.5 3v2 M6 5c.6 3 2.5 5.5 5 7 M11 5c-.6 3-2.6 5.6-6 7.5 M13 21l4-9 4 9 M14.5 18h5",
  ],
  target: [
    "Цель",
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 11.6v.8",
  ],
  bulb: [
    "Идеи",
    "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z",
  ],
  talk: [
    "Защита",
    "M12 4c4.7 0 8 2.7 8 6s-3.3 6-8 6c-.9 0-1.8-.1-2.6-.3L5 18l1-3.4C4.7 13.5 4 11.8 4 10c0-3.3 3.3-6 8-6z M9 10h6",
  ],
  sigma: ["Математика", "M17 5H7l5 7-5 7h10"],
  star: [
    "Избранное",
    "M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z",
  ],
  calendar: [
    "План",
    "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z M4 10h16 M8 3.5V7 M16 3.5V7",
  ],
  people: [
    "Команда",
    "M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6z M3.5 19a5.5 5.5 0 0 1 11 0 M16 11a2.5 2.5 0 1 0 0-5 M17.5 14.5A4.5 4.5 0 0 1 20.5 19",
  ],
  leaf: ["Природа", "M5 19c0-8 5-14 15-14 0 10-6 15-14 15 M5 19l7-7"],
  music: [
    "Музыка",
    "M9 18V6l10-2v12 M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z M19 16a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z",
  ],
  law: [
    "Право",
    "M12 4v16 M8 20h8 M5 8h14 M5 8l-2.5 6a2.5 2.5 0 0 0 5 0z M19 8l-2.5 6a2.5 2.5 0 0 0 5 0z",
  ],
  heart: [
    "Медицина",
    "M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 7.5 2.5c0 5.5-7.5 10-7.5 10z",
  ],
  cap: [
    "Учёба",
    "M2.5 9.5 12 5l9.5 4.5L12 14z M6.5 11.5v4c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4 M21.5 9.5v5",
  ],
  rocket: [
    "Запуск",
    "M14.5 4.5c2.5-1 5-1 5-1s0 2.5-1 5L13 14l-3-3z M10 11l-3.5.5L4 14l3.5.5 M13 14l-.5 3.5L10 20l-.5-3.5 M15.5 8.5h.01",
  ],
  folder: [
    "Папка",
    "M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2a2 2 0 0 1 1.5.7l1.3 1.5h6A2.5 2.5 0 0 1 20.5 9.7v7.8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5z",
  ],
  sparkle: [
    "Магия",
    "M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z M18.5 16v4 M16.5 18h4",
  ],
} as const;

export type GlyphId = keyof typeof AVATAR_GLYPHS;

export type ProfileAvatar = {
  kind: AvatarKind;
  letter: string;
  glyph: GlyphId;
  emoji: string;
  hue: number;
  /** Макетное фото: без файла, только локальный портрет. */
  photo: boolean;
  /**
   * Запасные book и 📚 уже стоят на аватаре.
   * Ячейка закрашивается только после щелчка.
   */
  glyphPicked: boolean;
  emojiPicked: boolean;
};

export const INITIAL_AVATAR: ProfileAvatar = {
  kind: "letter",
  letter: "",
  glyph: "book",
  emoji: "📚",
  hue: 0,
  photo: false,
  glyphPicked: false,
  emojiPicked: false,
};

export const AVATAR_MODES: readonly { kind: AvatarKind; label: string }[] = [
  { kind: "letter", label: "Буква" },
  { kind: "glyph", label: "Знак" },
  { kind: "emoji", label: "Эмодзи" },
  { kind: "photo", label: "Фото" },
];

/** Буква на аватаре: своя как набрана, иначе первая буква имени заглавная. */
export function avatarLetters(avatar: ProfileAvatar, name: string): string {
  const typed = avatar.letter.slice(0, 2);
  if (typed) return typed;
  const first = name.trim()[0];
  return first ? first.toUpperCase() : "Д";
}

/** Ячейка знака закрашена только после выбора, не из запасного book. */
export function avatarGlyphSelected(
  avatar: ProfileAvatar,
  id: GlyphId
): boolean {
  return avatar.glyphPicked && avatar.glyph === id;
}

/** Ячейка эмодзи закрашена только после выбора, не из запасного 📚. */
export function avatarEmojiSelected(
  avatar: ProfileAvatar,
  emoji: string
): boolean {
  return avatar.emojiPicked && avatar.emoji === emoji;
}

/** «Убрать» снимает фото и возвращает букву, не стирая набранный текст. */
export function avatarWithoutPhoto(avatar: ProfileAvatar): ProfileAvatar {
  return { ...avatar, kind: "letter", photo: false };
}

export function avatarHue(avatar: ProfileAvatar): AvatarHue {
  const hue = AVATAR_HUES[avatar.hue] ?? AVATAR_HUES[0];
  if (!hue) throw new Error("Нет цвета аватара");
  return hue;
}
