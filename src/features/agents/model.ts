/** Агент вместо пресета: личная коллекция или агент одной папки. */

/**
 * Палитра плитки. Бирюзовый, малиновый и фиолетовый в токене не названы,
 * поэтому стоят на ближайшей паре статуса. Зелёный и янтарный артборда
 * тоже не равны --success и --wait.
 */
export const AGENT_HUES = [
  { label: "Индиго", color: "var(--accent)", tint: "var(--accent-tint)" },
  { label: "Бирюзовый", color: "var(--info)", tint: "var(--info-tint)" },
  { label: "Зелёный", color: "var(--success)", tint: "var(--success-tint)" },
  { label: "Янтарный", color: "var(--wait)", tint: "var(--wait-tint)" },
  { label: "Терракота", color: "var(--danger)", tint: "var(--danger-tint)" },
  { label: "Малиновый", color: "var(--danger)", tint: "var(--danger-tint)" },
  { label: "Фиолетовый", color: "var(--accent)", tint: "var(--accent-tint)" },
  { label: "Графит", color: "var(--muted)", tint: "var(--fill)" },
] as const;

/** Папка и агент кадра «Агенты папки». */
export const FOLDER_AGENTS_FOLDER_ID = "ml-coursework";
export const FOLDER_AGENTS_AGENT_ID = "analyst";

/** Строка сайдбара папки на артборде и агент того же кадра. */
export const FOLDER_AGENT_SEED = {
  an: "analyst",
  nk: "norm",
  mt: "methodologist",
} as const;

export function folderAgentId(seed: string): string | null {
  if (!Object.hasOwn(FOLDER_AGENT_SEED, seed)) return null;
  return FOLDER_AGENT_SEED[seed as keyof typeof FOLDER_AGENT_SEED];
}

export function folderAgentSeed(agentId: string): string | null {
  const found = Object.entries(FOLDER_AGENT_SEED).find(
    ([, id]) => id === agentId
  );
  return found?.[0] ?? null;
}

export type AgentHue = (typeof AGENT_HUES)[number];

/** Знаки агента: один контур, цвет берётся из палитры. Порядок — сетка выбора. */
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
  plan: "План",
  team: "Команда",
  leaf: "Природа",
  music: "Музыка",
  scale: "Право",
  heart: "Медицина",
  cap: "Учёба",
  rocket: "Запуск",
  folder: "Папка",
  sparkle: "Магия",
} as const;

/** Знаки каталога библиотеки. В выборе иконки при создании агента их нет. */
export const LIBRARY_GLYPHS = {
  code: "Код",
  law: "Право",
  star: "Избранное",
  rocket: "Запуск",
} as const;

export const AGENT_EMOJIS = [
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

/** Папки, которые агент может занять. Имена — как в макете экрана агента. */
export const AGENT_PLACEMENT_FOLDERS = [
  { id: "ml-coursework", name: "ML-курсовая" },
  { id: "diploma", name: "Диплом" },
  { id: "journal-article", name: "Статьи" },
] as const;

export function placementFolderName(folderId: string): string {
  return (
    AGENT_PLACEMENT_FOLDERS.find((folder) => folder.id === folderId)?.name ??
    folderId
  );
}

/** Заготовки в диалоге «Новый агент», вкладка «Из моих агентов». */
export const CREATE_BASIS = [
  {
    letter: "А",
    name: "Аналитик литературы",
    role: "Ищет и сравнивает статьи, ведёт обзор",
    agentId: "analyst",
  },
  {
    letter: "Н",
    name: "Нормоконтроль",
    role: "Проверяет оформление по ГОСТ",
    agentId: "norm",
  },
  {
    letter: "Р",
    name: "Научный редактор",
    role: "Правит стиль и логику текста",
    agentId: "editor",
  },
  {
    letter: "С",
    name: "Статистик",
    role: "Считает, проверяет гипотезы, строит графики",
    agentId: "statistician",
  },
  {
    letter: "П",
    name: "Переводчик",
    role: "Аннотации и статьи на английский",
    agentId: null,
  },
] as const;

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
  /** Номер сохранённой версии, которая ушла в библиотеку. */
  version: number;
};

export type AgentMarkKind = "glyph" | "letter" | "emoji";

export type Agent = {
  id: string;
  name: string;
  role: string;
  glyph: AgentGlyph;
  /** Чем нарисована плитка. Буква хранит регистр, как её ввели. */
  mark?: AgentMarkKind;
  letters?: string;
  emoji?: string;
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
  topK?: number | null;
  maxTokens?: number | null;
  seed?: number | null;
  repeatPenalty?: number | null;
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
