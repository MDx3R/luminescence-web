import type { ChatEntry, FolderTree } from "@/features/folders/model";
import { chatStatusLabel, toStatusBadge } from "@/features/folders/status";
import {
  findTopFolder,
  listChats,
  listDocuments,
} from "@/features/folders/tree";
import type { GraphChat } from "@/features/graphs/model";
import {
  NO_FOLDER_NAME,
  RECENT_LIMIT,
  type NamedGraph,
  type RecentItem,
  type RecentMark,
  type WaitItem,
} from "@/features/home/model";
import { formatClock } from "@/lib/format";
import { routes } from "@/lib/routes";

const DAY_KEY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Moscow",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const HOUR = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow",
  hour: "numeric",
  hourCycle: "h23",
});

/** Пустое поле не отправляется: одни пробелы — тоже пусто. */
export function canSend(draft: string): boolean {
  return draft.trim() !== "";
}

/** Приветствие по московскому часу: ночь, утро, день, вечер. */
export function greeting(now: string, name: string): string {
  const hour = Number(
    HOUR.formatToParts(new Date(now)).find((part) => part.type === "hour")
      ?.value
  );
  const hello =
    hour < 6
      ? "Доброй ночи"
      : hour < 12
        ? "Доброе утро"
        : hour < 18
          ? "Добрый день"
          : "Добрый вечер";
  return `${hello}, ${name}`;
}

const WEEKDAYS = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow",
  weekday: "short",
});

const DAY_MONTH_PARTS = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow",
  day: "numeric",
  month: "numeric",
});

/** Короткие месяцы, как в подписи «29 окт.». */
const MONTHS = [
  "янв.",
  "февр.",
  "мар.",
  "апр.",
  "мая",
  "июн.",
  "июл.",
  "авг.",
  "сент.",
  "окт.",
  "нояб.",
  "дек.",
];

/** Сколько календарных дней между датами по Москве. */
function moscowDaySpan(at: string, now: string): number {
  const start = Date.parse(`${DAY_KEY.format(new Date(at))}T00:00:00Z`);
  const end = Date.parse(`${DAY_KEY.format(new Date(now))}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

/** Дата без года: «29 окт.». */
function formatRecentDay(at: string): string {
  const parts = DAY_MONTH_PARTS.formatToParts(new Date(at));
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const month = Number(parts.find((part) => part.type === "month")?.value);
  return `${day} ${MONTHS[month - 1] ?? ""}`;
}

/**
 * Время строки «Недавнего»: только что — «сейчас», сегодня — часы,
 * вчера — «вчера», эта неделя — день («пн»), дальше — «29 окт.».
 */
export function formatRecentWhen(at: string, now: string): string {
  const elapsed = Date.parse(now) - Date.parse(at);
  if (elapsed >= 0 && elapsed < 60_000) return "сейчас";
  const days = moscowDaySpan(at, now);
  if (days <= 0) return formatClock(at);
  if (days === 1) return "вчера";
  if (days < 7) return WEEKDAYS.format(new Date(at)).replace(".", "");
  return formatRecentDay(at);
}

function byRecent(a: string | undefined, b: string | undefined): number {
  return (b ?? "").localeCompare(a ?? "");
}

function graphOf(
  chatId: string,
  graphChats: GraphChat[],
  graphs: NamedGraph[]
): { name: string | null; progress: number; stepLabel: string | null } | null {
  const link = graphChats.find((chat) => chat.chatId === chatId);
  if (!link) return null;
  return {
    name: graphs.find((graph) => graph.id === link.graphId)?.name ?? null,
    progress: link.progress,
    stepLabel: link.stepLabel ?? null,
  };
}

/** Запуск подписывается именем графа, обычный чат — своим. */
function waitTitle(
  chat: ChatEntry,
  graphChats: GraphChat[],
  graphs: NamedGraph[]
): string {
  if (!chat.startedFromGraph) return chat.name;
  const name = graphOf(chat.id, graphChats, graphs)?.name;
  return name ? `${name} · запуск` : chat.name;
}

/**
 * Что ждёт человека во всех папках и вне них: вопрос агента или ошибка.
 * Свежее выше. Обычные и идущие чаты сюда не попадают.
 */
export function listWaiting(
  tree: FolderTree,
  graphChats: GraphChat[],
  graphs: NamedGraph[]
): WaitItem[] {
  return listChats(tree)
    .filter(
      (chat): chat is ChatEntry & { status: "waiting" | "error" } =>
        // Ошибка запуска графа остаётся в его истории. На главной ошибка —
        // обычный чат, который не открылся, как в макете.
        chat.status === "waiting" ||
        (chat.status === "error" && !chat.startedFromGraph)
    )
    .sort(
      (a, b) =>
        byRecent(a.lastActivityAt, b.lastActivityAt) || a.id.localeCompare(b.id)
    )
    .map((chat) => ({
      id: chat.id,
      title: waitTitle(chat, graphChats, graphs),
      detail: chat.statusReason ?? chatStatusLabel(chat.status),
      cta: chat.status === "error" ? "Открыть" : "Ответить",
      tone: chat.status,
      href: routes.chat(chat.id),
    }));
}

function recentMark(chat: ChatEntry): RecentMark | null {
  return chat.status === "running" || chat.status === "unread"
    ? chat.status
    : null;
}

/**
 * Четыре последних чата, запуска и документа. Ожидание и ошибка остаются
 * в «Ждёт вас», чтобы не повторять одну и ту же строку.
 */
export function listRecent(
  tree: FolderTree,
  graphChats: GraphChat[],
  graphs: NamedGraph[],
  now: string,
  limit = RECENT_LIMIT
): RecentItem[] {
  const stamped: { at: string; item: RecentItem }[] = [];

  for (const chat of listChats(tree)) {
    if (!chat.lastActivityAt) continue;
    if (chat.status === "waiting" || chat.status === "error") continue;
    const graph = chat.startedFromGraph
      ? graphOf(chat.id, graphChats, graphs)
      : null;
    const mark = recentMark(chat);
    const badge = toStatusBadge(chat);
    const markTip =
      mark === "running" && graph
        ? `Работает · ${graph.stepLabel ?? `${graph.progress}%`}`
        : (badge?.tooltip ?? null);
    stamped.push({
      at: chat.lastActivityAt,
      item: {
        id: chat.id,
        kind: chat.startedFromGraph ? "run" : "chat",
        title: chat.startedFromGraph && graph?.name ? graph.name : chat.name,
        folderName: findTopFolder(tree, chat.id)?.name ?? NO_FOLDER_NAME,
        when: formatRecentWhen(chat.lastActivityAt, now),
        href: routes.chat(chat.id),
        mark,
        markTip: mark ? markTip : null,
      },
    });
  }

  for (const document of listDocuments(tree)) {
    if (!document.updatedAt) continue;
    stamped.push({
      at: document.updatedAt,
      item: {
        id: document.id,
        kind: "document",
        title: document.name.endsWith(".md")
          ? document.name
          : `${document.name}.md`,
        folderName: findTopFolder(tree, document.id)?.name ?? NO_FOLDER_NAME,
        when: formatRecentWhen(document.updatedAt, now),
        href: routes.document(document.id),
        mark: null,
        markTip: null,
      },
    });
  }

  return stamped
    .sort(
      (a, b) => b.at.localeCompare(a.at) || a.item.id.localeCompare(b.item.id)
    )
    .slice(0, limit)
    .map((entry) => entry.item);
}
