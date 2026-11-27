import type { IconName } from "@/components/icon";
import type { ChatEntry } from "@/features/folders/model";
import type { SourceSelection } from "@/features/sources/model";

/** Сколько чатов панель показывает, пока список не раскрыт. */
export const CHAT_LIST_LIMIT = 5;

/**
 * Чаты начального кадра «Правая панель чата», в порядке артборда.
 * Остальные чаты дерева на этот кадр не выходят.
 */
export const PANEL_CHAT_NAMES = [
  "Идеи для методологии",
  "Выбор темы",
  "Метрики качества ответов",
  "План эксперимента",
  "Сравнение эмбеддингов",
  "Вопросы к защите",
  "Оформление графиков",
  "Подбор датасета",
] as const;

/** Оркестратор папки на артборде. Настройки папки всё ещё держат другого. */
export const FOLDER_LEAD_NAME = "Научный руководитель";

export const FOLDER_LEAD_CHAT_ID = "methodology-ideas";

export const PREVIOUS_CHAT_ID = "topic-choice";

/** Цитата, открытая в начальном кадре ленты. */
export const INITIAL_CITATION_KEY = "a1:1";

export type ChatWhen = "today" | "yesterday" | "earlier";

export type PanelChatStatus = "running" | "unread";

export type PanelChatRow = {
  id: string;
  name: string;
  when: ChatWhen;
  status?: PanelChatStatus;
};

export type PanelZone = "agents" | "chats" | "documents";

export type DocumentView = "visual" | "source";

const WHEN_LABEL: Record<ChatWhen, string> = {
  today: "Сегодня",
  yesterday: "Вчера",
  earlier: "Ранее",
};

export const CHAPTER_TABLE = {
  title: "Таблица 1 — Сценарии и требования к источникам",
  head: ["Сценарий", "Источники", "Как проверить"],
  rows: [
    ["Ассистент по курсу", "материалы дисциплины", "цитата из лекции"],
    ["Курсовые и ВКР", "обзоры, статьи", "ссылка на страницу"],
    ["Проверка оформления", "ГОСТ, методичка", "пункт стандарта"],
  ],
} as const;

export type GlyphName = "cap" | "compass" | "shield" | "talk";

/** Знаки агентов чата папки. Своих контуров в наборе нет. */
export const glyphIcon = {
  cap: "graduation-cap",
  compass: "compass",
  shield: "shield-check",
  talk: "chat",
} as const satisfies Record<GlyphName, IconName>;

export type PanelCite = {
  key: string;
  n: number;
  name: string;
  where: string;
  pre: string;
  hit: string;
  post: string;
};

export type PanelPart =
  { kind: "text"; text: string } | { kind: "cite"; cite: PanelCite };

export type PanelCall = {
  name: string;
  glyph: GlyphName;
  task: string;
};

export type PanelEdit = {
  id: string;
  path: string;
  add: number;
  del: number;
  lines: { sign: "+" | "-"; text: string }[];
  rest?: string;
};

export type PanelMessage =
  | { id: string; kind: "user"; text: string; mention?: string }
  | {
      id: string;
      kind: "agent";
      name: string;
      glyph: GlyphName;
      /** Подпись «позвал …», если оркестратор сам вызвал участника. */
      calledBy?: string;
      /** Участник отвечает не от своего края: линия слева. */
      aside: boolean;
      parts: PanelPart[];
      calls?: PanelCall[];
      edits?: PanelEdit[];
    };

export type PanelPerson = {
  name: string;
  glyph: GlyphName;
  via?: string;
};

export type PanelThread = {
  chatId: string;
  title: string;
  leadName: string;
  leadGlyph: GlyphName;
  participants: PanelPerson[];
  /** Над полем видна строка «работает». */
  working: boolean;
  messages: PanelMessage[];
};

/** Календарный день строки ISO, без часов машины. */
export function isoDay(iso: string): string {
  return iso.slice(0, 10);
}

export function previousDay(isoDayValue: string): string {
  const [year, month, day] = isoDayValue.split("-").map(Number);
  const utc = Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
  const prev = new Date(utc - 86_400_000);
  const y = prev.getUTCFullYear();
  const m = String(prev.getUTCMonth() + 1).padStart(2, "0");
  const d = String(prev.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function chatWhen(activityAt: string, now: string): ChatWhen {
  const day = isoDay(activityAt);
  const today = isoDay(now);
  if (day === today) return "today";
  if (day === previousDay(today)) return "yesterday";
  return "earlier";
}

export function panelChatRows(
  chats: readonly ChatEntry[],
  now: string,
  extra: readonly { id: string; name: string }[]
): PanelChatRow[] {
  const byName = new Map(chats.map((chat) => [chat.name, chat]));
  const known = PANEL_CHAT_NAMES.flatMap((name) => {
    const chat = byName.get(name);
    if (!chat?.lastActivityAt) return [];
    const status =
      chat.status === "running" || chat.status === "unread"
        ? chat.status
        : undefined;
    return [
      {
        id: chat.id,
        name: chat.name,
        when: chatWhen(chat.lastActivityAt, now),
        status,
      },
    ];
  });
  const created = extra.map((chat) => ({
    id: chat.id,
    name: chat.name,
    when: "today" as const,
  }));
  return [...created, ...known];
}

export function visiblePanelChats(
  rows: readonly PanelChatRow[],
  expanded: boolean
): PanelChatRow[] {
  return expanded ? [...rows] : rows.slice(0, CHAT_LIST_LIMIT);
}

export function hiddenChatCount(total: number, expanded: boolean): number {
  if (expanded || total <= CHAT_LIST_LIMIT) return 0;
  return total - CHAT_LIST_LIMIT;
}

export function groupPanelChats(
  rows: readonly PanelChatRow[]
): { label: string; items: PanelChatRow[] }[] {
  const order: ChatWhen[] = ["today", "yesterday", "earlier"];
  return order.flatMap((when) => {
    const items = rows.filter((row) => row.when === when);
    return items.length > 0 ? [{ label: WHEN_LABEL[when], items }] : [];
  });
}

/** Первый созданный чат без номера, следующий — «Новый чат 2». */
export function nextCreatedChatName(already: number): string {
  return already === 0 ? "Новый чат" : `Новый чат ${already + 1}`;
}

/** Пустой ввод сообщение не создаёт. */
export function messageToSend(draft: string): string | null {
  const text = draft.trim();
  return text.length > 0 ? text : null;
}

export function swappedChat(
  current: string,
  previous: string | null
): { current: string; previous: string } | null {
  if (!previous || previous === current) return null;
  return { current: previous, previous: current };
}

export function toggledCitation(
  open: string | null,
  key: string
): string | null {
  return open === key ? null : key;
}

export function ruCount(
  n: number,
  one: string,
  few: string,
  many: string
): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? one
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)
        ? few
        : many;
  return `${n} ${word}`;
}

export function editsLabel(fileCount: number): string {
  return `Изменения в папке · ${ruCount(fileCount, "файл", "файла", "файлов")}`;
}

export type SourceChip = {
  areas: string;
  tags: string;
  empty: boolean;
};

/** Подпись чипа источников папки: области и теги из настроек, без окна выбора. */
export function folderSourceChip(
  sources: SourceSelection,
  scopes: readonly { id: string; name: string }[]
): SourceChip {
  if (sources.mode === "library") {
    return { areas: "Все источники", tags: "", empty: false };
  }
  const areas = sources.scopeIds
    .flatMap((id) => {
      const scope = scopes.find((item) => item.id === id);
      return scope ? [scope.name] : [];
    })
    .join(", ");
  const tags = sources.tags.map((tag) => `#${tag}`).join(", ");
  return { areas, tags, empty: areas.length === 0 && tags.length === 0 };
}

/**
 * Исходный вид главы дописывает таблицу артборда перед последним абзацем.
 * В моке документа таблицы нет: контракт редактора её не ждёт.
 */
export function chapterSource(markdown: string): string {
  const last =
    "При этом остаются открытыми вопросы качества источников и академической честности";
  if (markdown.includes(CHAPTER_TABLE.title) || !markdown.includes(last)) {
    return markdown;
  }
  const head = `| ${CHAPTER_TABLE.head.join(" | ")} |`;
  const rule = `|${CHAPTER_TABLE.head.map(() => "---").join("|")}|`;
  const body = CHAPTER_TABLE.rows
    .map((row) => `| ${row.join(" | ")} |`)
    .join("\n");
  const table = `${CHAPTER_TABLE.title}\n\n${head}\n${rule}\n${body}\n\n`;
  return markdown.replace(last, `${table}${last}`);
}

/** Кадр «Правки» показывает правки агента прямо в тексте главы. */
export function showsAgentDiff(): boolean {
  return true;
}
