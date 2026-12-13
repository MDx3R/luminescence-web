import {
  NO_FOLDER_NAME,
  RECENT_LIMIT,
  type HomeChatSnapshot,
  type HomeDocumentSnapshot,
  type HomeRecentItem,
  type HomeRecentStatus,
  type HomeWaitItem,
  type HomeWaitReason,
} from "@/entities/home/model/types";
import { routes } from "@/shared/config/routes";
import { formatClock } from "@/shared/lib/format";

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

const DEFAULT_WAIT_DETAIL: Record<HomeWaitReason, string> = {
  answer: "Агент ждёт ответа",
  confirm: "Агент ждёт подтверждения",
  edits: "Агент предлагает правки",
  error: "Ошибка выполнения",
};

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

function byRecent(
  a: string | null | undefined,
  b: string | null | undefined
): number {
  return (b ?? "").localeCompare(a ?? "");
}

/**
 * Что ждёт человека во всех папках и вне них: вопрос, подтверждение, правки или ошибка.
 * Свежее выше. Обычные и идущие чаты сюда не попадают.
 */
export function selectHomeWaits(
  chats: readonly HomeChatSnapshot[]
): HomeWaitItem[] {
  return chats
    .filter(
      (chat): chat is HomeChatSnapshot & { status: "waiting" | "error" } =>
        chat.status === "waiting" || chat.status === "error"
    )
    .sort(
      (a, b) =>
        byRecent(a.lastActivityAt, b.lastActivityAt) || a.id.localeCompare(b.id)
    )
    .map((chat) => {
      const reason: HomeWaitReason =
        chat.status === "error" ? "error" : (chat.waitReason ?? "answer");
      return {
        id: chat.id,
        title: chat.title,
        what: chat.statusDetail ?? DEFAULT_WAIT_DETAIL[reason],
        cta: chat.status === "error" ? "Открыть" : "Ответить",
        tone: chat.status,
        reason,
        href: routes.chat(chat.id),
      };
    });
}

function recentStatus(chat: HomeChatSnapshot): HomeRecentStatus | null {
  return chat.status === "working" || chat.status === "new"
    ? chat.status
    : null;
}

/**
 * Четыре последних чата и документа. Ожидание и ошибка остаются
 * в «Ждёт вас», чтобы не повторять одну и ту же строку.
 */
export function selectHomeRecent(
  chats: readonly HomeChatSnapshot[],
  documents: readonly HomeDocumentSnapshot[],
  now: string,
  limit: number = RECENT_LIMIT
): HomeRecentItem[] {
  const stamped: { at: string; item: HomeRecentItem }[] = [];

  for (const chat of chats) {
    if (!chat.lastActivityAt) continue;
    if (chat.status === "waiting" || chat.status === "error") continue;
    const status = recentStatus(chat);
    const statusTip =
      status === "working"
        ? (chat.workingTip ?? "Работает")
        : status === "new"
          ? "Новый ответ"
          : null;
    stamped.push({
      at: chat.lastActivityAt,
      item: {
        id: chat.id,
        kind: "chat",
        title: chat.title,
        folderId: chat.folderId ?? "none",
        folderName: chat.folderName ?? NO_FOLDER_NAME,
        when: formatRecentWhen(chat.lastActivityAt, now),
        href: routes.chat(chat.id),
        status,
        statusTip,
      },
    });
  }

  for (const document of documents) {
    if (!document.updatedAt) continue;
    stamped.push({
      at: document.updatedAt,
      item: {
        id: document.id,
        kind: "document",
        title: document.title.endsWith(".md")
          ? document.title
          : `${document.title}.md`,
        folderId: document.folderId ?? "none",
        folderName: document.folderName ?? NO_FOLDER_NAME,
        when: formatRecentWhen(document.updatedAt, now),
        href: routes.document(document.id),
        status: null,
        statusTip: null,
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
