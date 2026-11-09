import type {
  ChatEntry,
  Folder,
  FolderEntry,
  FolderTree,
} from "@/features/folders/model";
import {
  findTopFolder,
  listFolderChats,
  listFolderDocuments,
} from "@/features/folders/tree";
import { parseScreen } from "@/lib/routes";

/** Чаты без папки: в переключателе отдельная строка, раздела документов нет. */
export const LOOSE_FOLDER_ID = "loose";

export const LOOSE_FOLDER_NAME = "Без папки";

/** Как на макете: две рабочие папки закреплены, остальные ищутся. */
export const INITIAL_PINNED_FOLDERS = ["ml-coursework", "thesis"] as const;

/** В разделе «Чаты» видно семь последних, остальные — под «Ещё». */
export const CHAT_PREVIEW = 7;

export const SEARCH_PLACEHOLDER_FOLDER = "Искать в папке…";

export const SEARCH_PLACEHOLDER_ALL = "Искать во всех папках…";

export const FOLDER_SEARCH_PLACEHOLDER = "Найти папку…";

/** Пустой поиск внутри папки: та же фраза, что в палитре макета. */
export const SEARCH_EMPTY_IN_FOLDER =
  "В этой папке ничего не нашлось · Backspace — искать везде";

/** Пустой поиск по всем папкам. */
export const SEARCH_EMPTY = "Ничего не нашлось";

export const FOLDER_SEARCH_EMPTY = "Папок с таким названием нет";

export const DOCUMENTS_EMPTY = "Пока нет документов";

export const AGENTS_EMPTY = "Пока нет агентов";

export type CurrentKind = "agent" | "chat" | "document";

/** Одна залитая строка. Агент, чат и документ вместе не бывают текущими. */
export type CurrentRow = {
  kind: CurrentKind;
  id: string;
};

/** Клик, который действует, только пока адрес не сменился. */
export type RowPick = {
  path: string;
  row: CurrentRow;
};

/**
 * Открытая по адресу сущность. Главная и источник строку не красят.
 * Хост больше не стартует с пустого выбора: строка есть с первого кадра.
 */
export function openedRow(pathname: string): CurrentRow | null {
  const screen = parseScreen(pathname);
  if (!screen || screen.screen === "source") return null;
  return { kind: screen.screen, id: screen.id };
}

/** Клик записывает одну строку на текущем адресе и этим снимает остальные. */
export function pickRow(
  pathname: string,
  kind: CurrentKind,
  id: string
): RowPick {
  return { path: pathname, row: { kind, id } };
}

/**
 * Выбор с другого адреса не хранится. Иначе возврат на прежнюю страницу
 * снова красил бы строку, которую уже сменили.
 */
export function settleRowPick(
  pathname: string,
  pick: RowPick | null
): RowPick | null {
  if (pick && pick.path !== pathname) return null;
  return pick;
}

/**
 * Текущая строка этого кадра. Клик на том же адресе важнее открытой сущности.
 * Сменившийся адрес сразу показывает открытую сущность, без пустого кадра.
 */
export function resolveCurrentRow(
  pathname: string,
  pick: RowPick | null
): CurrentRow | null {
  const settled = settleRowPick(pathname, pick);
  if (settled) return settled.row;
  return openedRow(pathname);
}

/** Залита ровно эта строка. */
export function rowIsCurrent(
  current: CurrentRow | null,
  kind: CurrentKind,
  id: string
): boolean {
  return current?.kind === kind && current.id === id;
}

/** Подпись строки. Переименование меняет текст и не трогает текущую строку. */
export function sidebarTitle(
  titles: Readonly<Record<string, string>>,
  id: string,
  key: string
): string {
  return titles[id] ?? key;
}

/** Имя вставленного чата: первый — «Новый чат», дальше «Новый чат 2». */
export function nextFolderChatName(existing: number): string {
  return existing ? `Новый чат ${existing + 1}` : "Новый чат";
}

/** Документ, которого нет в статическом дереве: строка живёт только в панели. */
export const LOCAL_DOCUMENT_PREFIX = "local-doc:";

export function isLocalDocument(id: string): boolean {
  return id.startsWith(LOCAL_DOCUMENT_PREFIX);
}

export function localDocumentId(): string {
  return `${LOCAL_DOCUMENT_PREFIX}${crypto.randomUUID()}`;
}

/** Имя нового документа среди уже занятых в этой папке. */
export function nextDocumentName(names: readonly string[]): string {
  const taken = new Set(names);
  if (!taken.has("Новый документ")) return "Новый документ";
  let index = 2;
  while (taken.has(`Новый документ ${index}`)) index += 1;
  return `Новый документ ${index}`;
}

/** Ранг «Недавних» в переключателе, как `recent` в макете. Закреплённые сюда не попадают. */
const RECENT_FOLDER_RANK: Record<string, number> = {
  "ml-coursework": 1,
  "journal-article": 2,
  thesis: 3,
  "english-b2": 4,
};

export const PALETTE_COMMANDS = [
  { id: "new-chat", name: "Новый чат в папке", shortcut: "Ctrl + N" },
  { id: "switch-folder", name: "Сменить папку", shortcut: "Ctrl + O" },
  { id: "folder-settings", name: "Настройки папки", shortcut: "" },
  { id: "collapse", name: "Свернуть боковую панель", shortcut: "Ctrl + \\" },
  { id: "new-folder", name: "Новая папка", shortcut: "" },
] as const;

export type PaletteCommandId = (typeof PALETTE_COMMANDS)[number]["id"];

export type PaletteItem =
  | { kind: "chat"; id: string; name: string; where: string }
  | { kind: "document"; id: string; name: string; where: string }
  | { kind: "folder"; id: string; name: string }
  | { kind: "command"; id: PaletteCommandId; name: string; shortcut: string };

export type PaletteGroup = {
  title: string;
  items: PaletteItem[];
};

export type ChatWhen = "today" | "yesterday" | "week" | "earlier";

const WHEN_LABEL: Record<ChatWhen, string> = {
  today: "Сегодня",
  yesterday: "Вчера",
  week: "На этой неделе",
  earlier: "Ранее",
};

const WHEN_ORDER: readonly ChatWhen[] = [
  "today",
  "yesterday",
  "week",
  "earlier",
];

const DAY = 86_400_000;

export type ChatAttention = {
  running: boolean;
  waiting: number;
  error: boolean;
  unread: boolean;
};

export type SwitcherItem = {
  id: string;
  name: string;
  loose: boolean;
};

export type SwitcherGroup = {
  title: string;
  count: string;
  items: SwitcherItem[];
};

export type DocumentRow =
  | { kind: "subfolder"; folder: Folder; open: boolean; count: number }
  | {
      kind: "document";
      document: FolderEntry & { kind: "document" };
      nested: boolean;
    };

export type ChatGroup = {
  label: string;
  chats: ChatEntry[];
};

/** Плитка папки: буква и пара токенов. Неизвестная папка — нейтральная. */
export function folderTile(folder: { id: string; name: string }): {
  initial: string;
  className: string;
} {
  const known: Record<string, string> = {
    "ml-coursework": "bg-accent-tint text-link",
    thesis: "bg-warning-soft text-warning-foreground",
    "journal-article": "bg-success-soft text-success",
    diploma: "bg-hover text-muted-foreground",
    // В макете нет токена на эту пару: заливка #FDE8E4, буква #B4432C.
    "english-b2": "bg-[#FDE8E4] text-[#B4432C]",
    internship: "bg-[#FDE8E4] text-[#B4432C]",
    itnou: "bg-info-tint text-info",
    "admissions-bot": "bg-info-tint text-info",
    "research-seminar": "bg-success-soft text-success",
    "practice-report": "bg-warning-soft text-warning-foreground",
    // В макете нет токена на эту пару: заливка #F3E8FD, буква #7E3AC2.
    "department-guides": "bg-[#F3E8FD] text-[#7E3AC2]",
  };
  const initial = folder.name.trim().charAt(0).toLocaleUpperCase("ru") || "·";
  return {
    initial,
    className: known[folder.id] ?? "bg-hover text-muted-foreground",
  };
}

function includesName(name: string, query: string): boolean {
  return name.toLocaleLowerCase("ru").includes(query);
}

function dayStamp(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

/** Сегодня, вчера, эта неделя или раньше — по замороженным часам демо. */
export function chatWhen(at: string | undefined, now: string): ChatWhen {
  if (!at) return "earlier";
  const elapsed = Date.parse(now) - Date.parse(at);
  if (dayStamp(at) === dayStamp(now) || elapsed < 0) return "today";
  const yesterday = new Date(Date.parse(now) - DAY).toISOString();
  if (dayStamp(at) === dayStamp(yesterday)) return "yesterday";
  if (elapsed < 7 * DAY) return "week";
  return "earlier";
}

export function chatAttention(chats: readonly ChatEntry[]): ChatAttention {
  return {
    running: chats.some((chat) => chat.status === "running"),
    waiting: chats.filter((chat) => chat.status === "waiting").length,
    error: chats.some((chat) => chat.status === "error"),
    unread: chats.some((chat) => chat.status === "unread"),
  };
}

export function attentionFor(
  tree: FolderTree,
  folderId: string
): ChatAttention {
  if (folderId === LOOSE_FOLDER_ID) return chatAttention(tree.looseChats);
  const folder = tree.folders.find((item) => item.id === folderId);
  return chatAttention(folder ? listFolderChats(folder) : []);
}

/** Сколько других папок ждут человека или держат ошибку. */
export function otherFoldersNeedAttention(
  tree: FolderTree,
  currentId: string
): number {
  let count = 0;
  for (const folder of tree.folders) {
    if (folder.id === currentId) continue;
    const attention = chatAttention(listFolderChats(folder));
    if (attention.waiting > 0 || attention.error) count += 1;
  }
  if (currentId !== LOOSE_FOLDER_ID) {
    const loose = chatAttention(tree.looseChats);
    if (loose.waiting > 0 || loose.error) count += 1;
  }
  return count;
}

/**
 * Семь первых чатов в порядке папки. Закреплённые поднимаются наверх,
 * не меняя порядок остальных. moreLabel — «Ещё N» или «Свернуть».
 */
export function previewChats(
  chats: readonly ChatEntry[],
  showAll: boolean,
  pinnedIds: ReadonlySet<string> = new Set()
): { visible: ChatEntry[]; moreLabel: string | null } {
  const ordered = [
    ...chats.filter((chat) => pinnedIds.has(chat.id)),
    ...chats.filter((chat) => !pinnedIds.has(chat.id)),
  ];
  if (ordered.length <= CHAT_PREVIEW)
    return { visible: ordered, moreLabel: null };
  if (showAll) return { visible: ordered, moreLabel: "Свернуть" };
  const hidden = ordered.length - CHAT_PREVIEW;
  return {
    visible: ordered.slice(0, CHAT_PREVIEW),
    moreLabel: `Ещё ${hidden}`,
  };
}

/** Группы видимых чатов. Закреплённые — отдельная группа над датами. */
export function groupChats(
  chats: readonly ChatEntry[],
  now: string,
  pinnedIds: ReadonlySet<string> = new Set()
): ChatGroup[] {
  const pinned = chats.filter((chat) => pinnedIds.has(chat.id));
  const dated = WHEN_ORDER.map((when) => ({
    label: WHEN_LABEL[when],
    chats: chats.filter(
      (chat) =>
        !pinnedIds.has(chat.id) && chatWhen(chat.lastActivityAt, now) === when
    ),
  })).filter((group) => group.chats.length > 0);
  return pinned.length
    ? [{ label: "Закреплённые", chats: pinned }, ...dated]
    : dated;
}

export function filterByName<T extends { name: string }>(
  items: readonly T[],
  query: string
): T[] {
  const normalized = query.trim().toLocaleLowerCase("ru");
  if (!normalized) return [...items];
  return items.filter((item) => includesName(item.name, normalized));
}

/**
 * Документы и подпапки раздела. Поиск по имени оставляет совпавшую ветку
 * и раскрывает её. Свёрнутая подпапка показывает число документов.
 */
export function documentRows(
  entries: readonly FolderEntry[],
  openIds: ReadonlySet<string>,
  query: string
): DocumentRow[] {
  const normalized = query.trim().toLocaleLowerCase("ru");
  const rows: DocumentRow[] = [];
  for (const entry of entries) {
    if (entry.kind === "chat") continue;
    if (entry.kind === "document") {
      if (!normalized || includesName(entry.name, normalized)) {
        rows.push({ kind: "document", document: entry, nested: false });
      }
      continue;
    }
    const documents = entry.entries.filter(
      (child): child is FolderEntry & { kind: "document" } =>
        child.kind === "document"
    );
    const nameHit = normalized !== "" && includesName(entry.name, normalized);
    const matched = nameHit
      ? documents
      : documents.filter((document) => includesName(document.name, normalized));
    if (normalized && !nameHit && matched.length === 0) continue;
    const open = normalized ? true : openIds.has(entry.id);
    rows.push({
      kind: "subfolder",
      folder: entry,
      open,
      count: documents.length,
    });
    if (!open) continue;
    for (const document of normalized ? matched : documents) {
      rows.push({ kind: "document", document, nested: true });
    }
  }
  return rows;
}

const looseItem = (): SwitcherItem => ({
  id: LOOSE_FOLDER_ID,
  name: LOOSE_FOLDER_NAME,
  loose: true,
});

/**
 * Переключатель: без запроса — без папки, закреплённые, недавние, остальные.
 * Запрос схлопывает список в «Найдено» или пустоту.
 */
export function switcherGroups(
  tree: FolderTree,
  pinnedIds: ReadonlySet<string>,
  query: string
): SwitcherGroup[] {
  const folders = tree.folders.map((folder): SwitcherItem => ({
    id: folder.id,
    name: folder.name,
    loose: false,
  }));
  const normalized = query.trim().toLocaleLowerCase("ru");
  if (normalized) {
    const items = [looseItem(), ...folders].filter((item) =>
      includesName(item.name, normalized)
    );
    return items.length
      ? [{ title: "Найдено", count: String(items.length), items }]
      : [];
  }
  const pinned = folders.filter((item) => pinnedIds.has(item.id));
  const rest = folders.filter((item) => !pinnedIds.has(item.id));
  const recent = rest
    .filter((item) => RECENT_FOLDER_RANK[item.id] !== undefined)
    .sort(
      (a, b) =>
        (RECENT_FOLDER_RANK[a.id] ?? 0) - (RECENT_FOLDER_RANK[b.id] ?? 0)
    );
  const recentIds = new Set(recent.map((item) => item.id));
  const remaining = rest
    .filter((item) => !recentIds.has(item.id))
    .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  return [
    { title: "", count: "", items: [looseItem()] },
    { title: "Закреплённые", count: "", items: pinned },
    { title: "Недавние", count: "", items: recent },
    { title: "Все папки", count: String(folders.length), items: remaining },
  ].filter((group) => group.items.length > 0);
}

type LocatedChat = { id: string; name: string; where: string };
type LocatedDocument = { id: string; name: string; where: string };

function chatsIn(tree: FolderTree, folderId: string): LocatedChat[] {
  if (folderId === LOOSE_FOLDER_ID) {
    return tree.looseChats.map((chat) => ({
      id: chat.id,
      name: chat.name,
      where: LOOSE_FOLDER_NAME,
    }));
  }
  const folder = tree.folders.find((item) => item.id === folderId);
  if (!folder) return [];
  return listFolderChats(folder).map((chat) => ({
    id: chat.id,
    name: chat.name,
    where: folder.name,
  }));
}

function allChats(tree: FolderTree): LocatedChat[] {
  return [
    ...chatsIn(tree, LOOSE_FOLDER_ID),
    ...tree.folders.flatMap((folder) => chatsIn(tree, folder.id)),
  ];
}

function documentsIn(tree: FolderTree, folderId: string): LocatedDocument[] {
  const folders =
    folderId === LOOSE_FOLDER_ID
      ? []
      : tree.folders.filter((folder) => folder.id === folderId);
  return folders.flatMap((folder) =>
    listFolderDocuments(folder).map((document) => ({
      id: document.id,
      name: document.name,
      where: folder.name,
    }))
  );
}

function commandItems(query: string): PaletteItem[] {
  const normalized = query.trim().toLocaleLowerCase("ru");
  return PALETTE_COMMANDS.filter(
    (command) => !normalized || includesName(command.name, normalized)
  ).map((command) => ({
    kind: "command",
    id: command.id,
    name: command.name,
    shortcut: command.shortcut,
  }));
}

/**
 * Командная палитра. Пустой запрос — недавние чаты области и команды.
 * С текстом — чаты, документы, папки (только без чипа) и команды.
 * Список папки под диалогом эта функция не фильтрует.
 */
export function paletteGroups(
  tree: FolderTree,
  folderId: string,
  query: string,
  scoped: boolean
): PaletteGroup[] {
  const normalized = query.trim().toLocaleLowerCase("ru");
  const commands = commandItems(normalized);
  if (!normalized) {
    const recent = (scoped ? chatsIn(tree, folderId) : allChats(tree)).slice(
      0,
      5
    );
    return [
      {
        title: scoped ? "Недавнее в папке" : "Недавнее",
        items: recent.map((chat) => ({ kind: "chat" as const, ...chat })),
      },
      { title: "Команды", items: commands },
    ].filter((group) => group.items.length > 0);
  }
  const chats = (scoped ? chatsIn(tree, folderId) : allChats(tree)).filter(
    (chat) => includesName(chat.name, normalized)
  );
  const documents = (
    scoped
      ? documentsIn(tree, folderId)
      : tree.folders.flatMap((folder) => documentsIn(tree, folder.id))
  ).filter((document) => includesName(document.name, normalized));
  const folders = scoped
    ? []
    : tree.folders.filter((folder) => includesName(folder.name, normalized));
  return [
    {
      title: "Чаты",
      items: chats
        .slice(0, 6)
        .map((chat) => ({ kind: "chat" as const, ...chat })),
    },
    {
      title: "Документы",
      items: documents
        .slice(0, 4)
        .map((document) => ({ kind: "document" as const, ...document })),
    },
    {
      title: "Папки",
      items: folders.slice(0, 3).map((folder) => ({
        kind: "folder" as const,
        id: folder.id,
        name: folder.name,
      })),
    },
    { title: "Команды", items: commands },
  ].filter((group) => group.items.length > 0);
}

export function entryFolderName(tree: FolderTree, entryId: string): string {
  return findTopFolder(tree, entryId)?.name ?? LOOSE_FOLDER_NAME;
}

/**
 * Какую папку показывает панель. Явный выбор важнее адреса, пока адрес
 * не сменился: смена папки не уводит со страницы.
 */
export function activeFolderId(
  tree: FolderTree,
  pathname: string,
  overrideId: string | null
): string {
  if (
    overrideId === LOOSE_FOLDER_ID ||
    (overrideId !== null &&
      tree.folders.some((folder) => folder.id === overrideId))
  ) {
    return overrideId;
  }
  const screen = parseScreen(pathname);
  if (screen) {
    const folder = findTopFolder(tree, screen.id);
    if (folder) return folder.id;
    if (
      screen.screen === "chat" &&
      tree.looseChats.some((chat) => chat.id === screen.id)
    ) {
      return LOOSE_FOLDER_ID;
    }
  }
  return tree.folders[0]?.id ?? LOOSE_FOLDER_ID;
}

/**
 * Раскрыть или свернуть раздел либо подпапку.
 * Адрес не меняется: у раздела нет своего экрана.
 */
export function toggleMember(
  ids: ReadonlySet<string>,
  id: string,
  pathname: string
): { ids: ReadonlySet<string>; pathname: string } {
  const next = new Set(ids);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return { ids: next, pathname };
}
