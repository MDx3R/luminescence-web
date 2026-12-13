import sampleUserAvatar from "@/shared/assets/avatars/sample-user.svg";
import type { IconName } from "@/shared/ui/icon";

export type AvatarKind = "letter" | "glyph" | "emoji" | "photo";

export type AvatarTone =
  "accent" | "teal" | "csv" | "amber" | "danger" | "rose" | "tag" | "slate";

export type AvatarHue = {
  label: string;
  tone: AvatarTone;
  color: string;
  tint: string;
};

/**
 * Статический импорт SVG в Next.js возвращает объект `{ src }`,
 * а в Vite/Vitest — строку пути.
 */
function resolveAssetUrl(asset: unknown): string {
  if (typeof asset === "string") return asset;
  if (
    typeof asset === "object" &&
    asset !== null &&
    "src" in asset &&
    typeof asset.src === "string"
  ) {
    return asset.src;
  }
  return "";
}

/** Портрет по умолчанию из дизайн-системы (sample-user.svg). */
export const SAMPLE_USER_AVATAR_URL: string = resolveAssetUrl(sampleUserAvatar);

/** Цвета иконки профиля из артборда Profile.dc.html (IC_HUES). */
export const AVATAR_HUES: readonly AvatarHue[] = [
  {
    label: "Индиго",
    tone: "accent",
    color: "var(--accent)",
    tint: "var(--accent-tint)",
  },
  {
    label: "Бирюзовый",
    tone: "teal",
    color: "var(--teal)",
    tint: "var(--teal-tint)",
  },
  {
    label: "Зелёный",
    tone: "csv",
    color: "var(--csv)",
    tint: "var(--csv-tint)",
  },
  {
    label: "Янтарный",
    tone: "amber",
    color: "var(--amber)",
    tint: "var(--amber-tint)",
  },
  {
    label: "Терракота",
    tone: "danger",
    color: "var(--danger)",
    tint: "var(--danger-tint)",
  },
  {
    label: "Малиновый",
    tone: "rose",
    color: "var(--rose)",
    tint: "var(--rose-tint)",
  },
  {
    label: "Фиолетовый",
    tone: "tag",
    color: "var(--tag)",
    tint: "var(--tag-tint)",
  },
  {
    label: "Графит",
    tone: "slate",
    color: "var(--slate)",
    tint: "var(--slate-tint)",
  },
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

/** Соответствие знака аватара имени иконки в дизайн-системе. */
export const AVATAR_GLYPH_ICON: Record<GlyphId, IconName> = {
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
  talk: "comment",
  sigma: "sigma",
  star: "star",
  calendar: "calendar",
  people: "agents",
  leaf: "leaf",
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
  /** Признак загруженного фото (демо-портрет sample-user.svg или пользовательский URL). */
  photo: boolean;
  photoSrc: string | null;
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
  photoSrc: null,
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

/** Включает режим фото, подставляя sample-user.svg, если свой адрес не передан. */
export function avatarWithPhoto(
  avatar: ProfileAvatar,
  photoSrc: string = SAMPLE_USER_AVATAR_URL
): ProfileAvatar {
  return {
    ...avatar,
    kind: "photo",
    photo: true,
    photoSrc,
  };
}

/** «Убрать» снимает фото и возвращает букву, не стирая набранный текст. */
export function avatarWithoutPhoto(avatar: ProfileAvatar): ProfileAvatar {
  return { ...avatar, kind: "letter", photo: false, photoSrc: null };
}

/** Возвращает адрес фото для режима photo, либо null если фото не загружено. */
export function avatarPhotoSrc(avatar: ProfileAvatar): string | null {
  if (!avatar.photo) return null;
  return avatar.photoSrc ?? SAMPLE_USER_AVATAR_URL;
}

export function avatarHue(avatar: ProfileAvatar): AvatarHue {
  const hue = AVATAR_HUES[avatar.hue] ?? AVATAR_HUES[0];
  if (!hue) throw new Error("Нет цвета аватара");
  return hue;
}
