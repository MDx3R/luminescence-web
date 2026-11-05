/** Агент вместо пресета: личная коллекция или агент одной папки. */

export const AGENT_HUES = [
  { label: "Индиго", color: "#5B5BD6", tint: "#EEEEFB" },
  { label: "Бирюзовый", color: "#0E7490", tint: "#E0F2F7" },
  { label: "Зелёный", color: "#15803D", tint: "#E7F6EC" },
  { label: "Янтарный", color: "#B45309", tint: "#FEF3E2" },
  { label: "Терракота", color: "#C2410C", tint: "#FBEFE7" },
  { label: "Малиновый", color: "#BE185D", tint: "#FCE7F3" },
  { label: "Фиолетовый", color: "#7C3AED", tint: "#F3E8FF" },
  { label: "Графит", color: "#475569", tint: "#EEF0F3" },
] as const;

export type AgentHue = (typeof AGENT_HUES)[number];

/** Знаки агента: один контур, цвет берётся из палитры. */
export const AGENT_GLYPHS = {
  book: "Литература",
  shield: "Проверка",
  compass: "Метод",
  pen: "Текст",
  chart: "Данные",
  target: "Цель",
  talk: "Защита",
  cap: "Учёба",
  lang: "Перевод",
  globe: "Интернет",
  bulb: "Идеи",
  sparkle: "Магия",
} as const;

/** Знаки каталога библиотеки. В выборе иконки при создании агента их нет. */
export const LIBRARY_GLYPHS = {
  code: "Код",
  law: "Право",
  star: "Избранное",
  rocket: "Запуск",
} as const;

export type AgentGlyph =
  keyof typeof AGENT_GLYPHS | keyof typeof LIBRARY_GLYPHS;

export const CATEGORY_GROUPS = [
  {
    title: "Учёба и наука",
    items: [
      "Исследование",
      "Учёба",
      "Проверка",
      "Математика",
      "Иностранные языки",
    ],
  },
  {
    title: "Текст",
    items: ["Письмо", "Перевод", "Презентации", "Креатив"],
  },
  {
    title: "Данные и техника",
    items: ["Данные и код", "Программирование"],
  },
  { title: "Предметные", items: ["Право", "Экономика", "Медицина"] },
  { title: "Прочее", items: ["Карьера", "Общие"] },
] as const;

export const AGENT_CATEGORIES = CATEGORY_GROUPS.flatMap((group) => group.items);

export type AgentCategory = (typeof AGENT_CATEGORIES)[number];

export type AgentOrigin = "own" | "library";

export type AgentFilter = "all" | "own" | "library";

export const AGENT_FILTERS: { value: AgentFilter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "own", label: "Созданы мной" },
  { value: "library", label: "Из библиотеки" },
];

export type PermissionKey = "search" | "web" | "edit" | "create" | "del";

export type PermissionMode = "auto" | "ask" | "no";

export const PERMISSION_MODES: { value: PermissionMode; label: string }[] = [
  { value: "auto", label: "Сам" },
  { value: "ask", label: "Спросит" },
  { value: "no", label: "Нельзя" },
];

export const PERMISSIONS: { key: PermissionKey; label: string }[] = [
  { key: "search", label: "Поиск по источникам" },
  { key: "web", label: "Поиск в интернете" },
  { key: "edit", label: "Правка документов папки" },
  { key: "create", label: "Создание документов" },
  { key: "del", label: "Удаление документов" },
];

export type Permissions = Record<PermissionKey, PermissionMode>;

export const DEFAULT_PERMISSIONS: Permissions = {
  search: "auto",
  web: "ask",
  edit: "ask",
  create: "ask",
  del: "no",
};

export type ReasoningDepth = "flex" | "low" | "mid" | "high";

export const REASONING_DEPTHS: { value: ReasoningDepth; label: string }[] = [
  { value: "flex", label: "Гибкая" },
  { value: "low", label: "Низкая" },
  { value: "mid", label: "Средняя" },
  { value: "high", label: "Высокая" },
];

export type HistoryMode = "compress" | "window";

export const HISTORY_MODES: { value: HistoryMode; label: string }[] = [
  { value: "compress", label: "Сжимать" },
  { value: "window", label: "Окно" },
];

/** Область или тег, который агент ищет сверх документов папки. */
export type KnowledgeItem = {
  id: string;
  label: string;
  count: number;
  /** Документы папки агент знает всегда, строку нельзя снять. */
  locked?: boolean;
};

export type MemoryItem = {
  id: string;
  text: string;
  source: string;
};

/** Где агент уже работает. Память у каждой папки своя. */
export type FolderPlacement = {
  folderId: string;
  role: string;
  memories: MemoryItem[];
};

export type PublicationVisibility = "link" | "all";

export type Publication = {
  visibility: PublicationVisibility;
  category: string;
  shareKnowledge: boolean;
  adds: number;
};

export type Agent = {
  id: string;
  name: string;
  role: string;
  glyph: AgentGlyph;
  hue: number;
  category: string;
  origin: AgentOrigin;
  author?: string;
  from: string;
  instruction: string;
  auto: boolean;
  depth: ReasoningDepth;
  history: HistoryMode;
  temperature: number;
  topP: number;
  memoryEnabled: boolean;
  knowledge: KnowledgeItem[];
  permissions: Permissions;
  version: number;
  /** Личная коллекция, видна из любой папки. */
  inMine: boolean;
  /**
   * Раздел «Агенты» этих папок. Роль оркестратора может быть в placements
   * и без строки в разделе.
   */
  folderIds: string[];
  placements: FolderPlacement[];
  libVersion?: number;
  updateDismissed?: boolean;
  /** Свою инструкцию обновление библиотеки по умолчанию не затирает. */
  instructionEdited?: boolean;
  publication?: Publication | null;
};

export const KNOWLEDGE_CATALOG: KnowledgeItem[] = [
  { id: "theory", label: "Теория", count: 6 },
  { id: "methods", label: "Методы", count: 1 },
  { id: "data", label: "Данные", count: 2 },
  { id: "requirements", label: "Требования", count: 3 },
  { id: "preprints", label: "Препринты", count: 1 },
  { id: "stats", label: "Статистика", count: 1 },
];

export const LOCKED_FOLDER_KNOWLEDGE: KnowledgeItem = {
  id: "folder-docs",
  label: "Документы папки",
  count: 0,
  locked: true,
};

export function hueOf(index: number): AgentHue {
  return AGENT_HUES[index] ?? AGENT_HUES[0];
}

export function folderPlacement(
  agent: Agent,
  folderId: string
): FolderPlacement | undefined {
  return agent.placements.find((placement) => placement.folderId === folderId);
}
