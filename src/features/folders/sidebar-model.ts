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

export type SearchHit =
  | { kind: "chat"; chat: ChatEntry; where: string }
  | {
      kind: "document";
      document: FolderEntry & { kind: "document" };
      where: string;
    }
  | { kind: "folder"; folder: Folder };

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
    "english-b2": "bg-danger-soft text-danger-icon",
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

function byActivity(a: ChatEntry, b: ChatEntry): number {
  return (b.lastActivityAt ?? "").localeCompare(a.lastActivityAt ?? "");
}

/**
 * Семь самых свежих чатов. moreLabel — «Ещё N» или «Свернуть»,
 * если список длиннее.
 */
export function previewChats(
  chats: readonly ChatEntry[],
  showAll: boolean
): { visible: ChatEntry[]; moreLabel: string | null } {
  const sorted = [...chats].sort(byActivity);
  if (sorted.length <= CHAT_PREVIEW)
    return { visible: sorted, moreLabel: null };
  if (showAll) return { visible: sorted, moreLabel: "Свернуть" };
  const hidden = sorted.length - CHAT_PREVIEW;
  return {
    visible: sorted.slice(0, CHAT_PREVIEW),
    moreLabel: `Ещё ${hidden}`,
  };
}

export function groupChats(
  chats: readonly ChatEntry[],
  now: string
): ChatGroup[] {
  return WHEN_ORDER.map((when) => ({
    label: WHEN_LABEL[when],
    chats: chats.filter((chat) => chatWhen(chat.lastActivityAt, now) === when),
  })).filter((group) => group.chats.length > 0);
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
    .map((item) => {
      const folder = tree.folders.find((candidate) => candidate.id === item.id);
      const latest = folder
        ? listFolderChats(folder).reduce(
            (stamp, chat) =>
              (chat.lastActivityAt ?? "") > stamp
                ? (chat.lastActivityAt ?? "")
                : stamp,
            ""
          )
        : "";
      return { item, latest };
    })
    .filter((entry) => entry.latest)
    .sort((a, b) => b.latest.localeCompare(a.latest))
    .map((entry) => entry.item);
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

/** Поиск по всем папкам: чаты, документы и сами папки. */
export function searchHits(
  tree: FolderTree,
  query: string
): {
  chats: SearchHit[];
  documents: SearchHit[];
  folders: SearchHit[];
} {
  const normalized = query.trim().toLocaleLowerCase("ru");
  const chats: SearchHit[] = [];
  const documents: SearchHit[] = [];
  const folders: SearchHit[] = [];
  if (!normalized) return { chats, documents, folders };
  for (const folder of tree.folders) {
    if (includesName(folder.name, normalized)) {
      folders.push({ kind: "folder", folder });
    }
    for (const chat of listFolderChats(folder)) {
      if (includesName(chat.name, normalized)) {
        chats.push({ kind: "chat", chat, where: folder.name });
      }
    }
    for (const document of listFolderDocuments(folder)) {
      if (includesName(document.name, normalized)) {
        documents.push({ kind: "document", document, where: folder.name });
      }
    }
  }
  for (const chat of tree.looseChats) {
    if (includesName(chat.name, normalized)) {
      chats.push({ kind: "chat", chat, where: LOOSE_FOLDER_NAME });
    }
  }
  return { chats, documents, folders };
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
