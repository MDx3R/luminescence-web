import type { IconName } from "@/shared/ui/icon";
import type { TileTone } from "@/shared/ui/tile";

/** 8 канонических оттенков иконки агента из IconPicker. */
export type AgentAvatarHue =
  "accent" | "teal" | "csv" | "amber" | "danger" | "rose" | "tag" | "slate";

export const AGENT_AVATAR_HUES: readonly AgentAvatarHue[] = [
  "accent",
  "teal",
  "csv",
  "amber",
  "danger",
  "rose",
  "tag",
  "slate",
] as const;

export const AGENT_HUE_LABELS: Readonly<Record<AgentAvatarHue, string>> = {
  accent: "Индиго",
  teal: "Бирюзовый",
  csv: "Зелёный",
  amber: "Янтарный",
  danger: "Терракота",
  rose: "Малиновый",
  tag: "Фиолетовый",
  slate: "Графит",
};

/** 24 знака сетки IconPicker из luminescence-design@97e716f. */
export type AgentIconGlyphOption = {
  name: IconName;
  label: string;
};

export const AGENT_ICON_GLYPHS: readonly AgentIconGlyphOption[] = [
  { name: "book", label: "Литература" },
  { name: "shield-check", label: "Проверка" },
  { name: "compass", label: "Метод" },
  { name: "flask-conical", label: "Эксперимент" },
  { name: "pencil", label: "Текст" },
  { name: "chart-column", label: "Данные" },
  { name: "globe", label: "Интернет" },
  { name: "code", label: "Код" },
  { name: "languages", label: "Перевод" },
  { name: "target", label: "Цель" },
  { name: "lightbulb", label: "Идеи" },
  { name: "chat", label: "Защита" },
  { name: "sigma", label: "Математика" },
  { name: "star", label: "Избранное" },
  { name: "calendar", label: "План" },
  { name: "agents", label: "Команда" },
  { name: "leaf", label: "Природа" },
  { name: "music", label: "Музыка" },
  { name: "scale", label: "Право" },
  { name: "heart", label: "Медицина" },
  { name: "graduation-cap", label: "Учёба" },
  { name: "rocket", label: "Запуск" },
  { name: "folder", label: "Папка" },
  { name: "sparkles", label: "Магия" },
] as const;

/** 24 эмодзи сетки IconPicker из luminescence-design@97e716f. */
export const AGENT_ICON_EMOJIS: readonly string[] = [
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

/** Внешний вид плитки агента: буква, знак, эмодзи или фото. */
export type AgentIcon =
  | { kind: "letter"; letter: string; hue: AgentAvatarHue }
  | { kind: "glyph"; glyph: IconName; hue: AgentAvatarHue }
  | { kind: "emoji"; emoji: string; hue: AgentAvatarHue }
  | { kind: "photo"; src: string };

export function agentHueToTileTone(hue: AgentAvatarHue): TileTone {
  return hue;
}
