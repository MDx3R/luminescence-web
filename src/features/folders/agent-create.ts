import type { IconName } from "@/components/icon";

/** Подписи знаков иконки агента. Контур берётся из набора Icons. */
export const AGENT_GLYPHS = {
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

export type AgentGlyph = keyof typeof AGENT_GLYPHS;

/** Знак набора для глифа. Листа в файлах Icons нет. */
export const AGENT_GLYPH_ICON: Record<AgentGlyph, IconName | null> = {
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

export const AGENT_HUES = [
  { hue: "var(--accent)", tint: "var(--accent-tint)", label: "Индиго" },
  { hue: "var(--teal)", tint: "var(--teal-tint)", label: "Бирюзовый" },
  { hue: "var(--csv)", tint: "var(--csv-tint)", label: "Зелёный" },
  { hue: "var(--amber)", tint: "var(--amber-tint)", label: "Янтарный" },
  { hue: "var(--danger)", tint: "var(--danger-tint)", label: "Терракота" },
  { hue: "var(--rose)", tint: "var(--rose-tint)", label: "Малиновый" },
  { hue: "var(--tag)", tint: "var(--tag-tint)", label: "Фиолетовый" },
  { hue: "var(--slate)", tint: "var(--slate-tint)", label: "Графит" },
] as const;

export const AGENT_EMOJI = [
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

export type AgentIconKind = "letter" | "glyph" | "emoji";

const ICON_MODES = [
  ["letter", "Буква"],
  ["glyph", "Знак"],
  ["emoji", "Эмодзи"],
] as const;

/** Вкладка «Фото» есть только если вызывающий макет передал `photo`. */
export function iconModes(photo?: false): typeof ICON_MODES;
export function iconModes(
  photo: true
): readonly [...typeof ICON_MODES, readonly ["photo", "Фото"]];
export function iconModes(photo = false) {
  return photo ? ([...ICON_MODES, ["photo", "Фото"]] as const) : ICON_MODES;
}

export type AgentIconDraft = {
  kind: AgentIconKind;
  glyph: AgentGlyph;
  emoji: string;
  letters: string;
  hueIndex: number;
};

/** Новый агент открывается знаком «перо» и индиго, пока человек не выбрал иное. */
export const DEFAULT_AGENT_ICON: AgentIconDraft = {
  kind: "glyph",
  glyph: "pen",
  emoji: "📚",
  letters: "",
  hueIndex: 0,
};

export type CreatePreset = {
  id: string;
  name: string;
  initial: string;
  tint: string;
  hue: string;
  description: string;
  glyph: AgentGlyph;
  hueIndex: number;
  category: string;
};

/** «Из моих агентов» в окне создания: пять строк макета, не каталог пресетов. */
export const CREATE_PRESETS: CreatePreset[] = [
  {
    id: "p1",
    name: "Аналитик литературы",
    initial: "А",
    tint: "var(--amber-tint)",
    hue: "var(--amber)",
    description: "Ищет и сравнивает статьи, ведёт обзор",
    glyph: "book",
    hueIndex: 3,
    category: "Исследование",
  },
  {
    id: "p2",
    name: "Нормоконтроль",
    initial: "Н",
    tint: "var(--csv-tint)",
    hue: "var(--csv)",
    description: "Проверяет оформление по ГОСТ",
    glyph: "shield",
    hueIndex: 2,
    category: "Проверка",
  },
  {
    id: "p3",
    name: "Научный редактор",
    initial: "Р",
    tint: "var(--accent-tint)",
    hue: "var(--accent)",
    description: "Правит стиль и логику текста",
    glyph: "pen",
    hueIndex: 0,
    category: "Письмо",
  },
  {
    id: "p4",
    name: "Статистик",
    initial: "С",
    tint: "var(--teal-tint)",
    hue: "var(--teal)",
    description: "Считает, проверяет гипотезы, строит графики",
    glyph: "chart",
    hueIndex: 1,
    category: "Математика",
  },
  {
    id: "p5",
    name: "Переводчик",
    initial: "П",
    tint: "var(--tag-tint)",
    hue: "var(--tag)",
    description: "Аннотации и статьи на английский",
    glyph: "lang",
    hueIndex: 6,
    category: "Перевод",
  },
];

export function filterCreatePresets(query: string): CreatePreset[] {
  const needle = query.trim().toLocaleLowerCase("ru");
  if (!needle) return CREATE_PRESETS;
  return CREATE_PRESETS.filter((preset) =>
    `${preset.name} ${preset.description}`
      .toLocaleLowerCase("ru")
      .includes(needle)
  );
}

/** Одна буква имени: макет собирает две, затем обрезает до первой. */
export function agentInitial(name: string): string {
  const words = name.trim().split(/\s+/);
  const raw = `${words[0]?.[0] ?? "?"}${words[1]?.[0] ?? ""}`;
  return raw.toUpperCase().slice(0, 1);
}

/** Свои буквы остаются как набраны: заглавные только у поля, через text-transform. */
export function iconLetters(letters: string, name: string): string {
  const custom = letters.trim();
  if (custom) return custom.slice(0, 2);
  return agentInitial(name || "Агент");
}

export function fieldsFromPreset(
  preset: CreatePreset,
  current: { name: string; role: string }
) {
  return {
    name: current.name || preset.name,
    role: current.role || preset.description,
    category: preset.category,
    kind: "glyph" as const,
    glyph: preset.glyph,
    hueIndex: preset.hueIndex,
  };
}

export function createdAgentFace(icon: AgentIconDraft) {
  const colors = AGENT_HUES[icon.hueIndex] ?? AGENT_HUES[0];
  return {
    kind: icon.kind,
    glyph: icon.glyph,
    emoji: icon.emoji,
    letters: icon.letters,
    tint: colors.tint,
    hue: colors.hue,
  };
}
