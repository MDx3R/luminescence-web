import type { IconName } from "@/components/icon";

export type AvatarKind = "letter" | "glyph" | "emoji" | "photo";

export type AvatarHue = { label: string; color: string; tint: string };

/** Цвета иконки профиля из макета. Индиго совпадает с accent / accent-soft. */
export const AVATAR_HUES: readonly AvatarHue[] = [
  { label: "Индиго", color: "var(--accent)", tint: "var(--accent-tint)" },
  { label: "Бирюзовый", color: "var(--teal)", tint: "var(--teal-tint)" },
  { label: "Зелёный", color: "var(--csv)", tint: "var(--csv-tint)" },
  { label: "Янтарный", color: "var(--amber)", tint: "var(--amber-tint)" },
  { label: "Терракота", color: "var(--danger)", tint: "var(--danger-tint)" },
  { label: "Малиновый", color: "var(--rose)", tint: "var(--rose-tint)" },
  { label: "Фиолетовый", color: "var(--tag)", tint: "var(--tag-tint)" },
  { label: "Графит", color: "var(--slate)", tint: "var(--slate-tint)" },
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
  book: "Литература",
  shield: "Проверка",
  compass: "Метод",
  flask: "Эксперимент",
  pen: "Текст",
  chart: "Данные",
  globe: "Интернет",
  code: "Код",
  lang: "Перевод",
  target: "Цель",
  bulb: "Идеи",
  talk: "Защита",
  sigma: "Математика",
  star: "Избранное",
  calendar: "План",
  people: "Команда",
  leaf: "Природа",
  music: "Музыка",
  law: "Право",
  heart: "Медицина",
  cap: "Учёба",
  rocket: "Запуск",
  folder: "Папка",
  sparkle: "Магия",
} as const;

export type GlyphId = keyof typeof AVATAR_GLYPHS;

/** Знак набора для ячейки. Листа в файлах Icons нет. */
export const AVATAR_GLYPH_ICON: Record<GlyphId, IconName | null> = {
  book: "book",
  shield: "shield-check",
  compass: "compass",
  flask: "flask-conical",
  pen: "pencil",
  chart: "chart-column",
  globe: "globe",
  code: "code",
  lang: "languages",
  target: "target",
  bulb: "lightbulb",
  talk: "chat",
  sigma: "sigma",
  star: "star",
  calendar: "calendar",
  people: "agents",
  leaf: null,
  music: "music",
  law: "scale",
  heart: "heart",
  cap: "graduation-cap",
  rocket: "rocket",
  folder: "folder",
  sparkle: "sparkles",
};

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
