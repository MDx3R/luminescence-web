import type { ScreenHref } from "@/lib/routes";

/** Сколько строк в «Недавнем»: полные списки остаются в сайдбаре. */
export const RECENT_LIMIT = 4;

/** Чаты вне папок в выборе «где создать» и в подписи строки. */
export const NO_FOLDER_NAME = "Без папки";

/** Одна новость о выпуске над приветствием. */
export const HOME_NEWS = "Новое в 0.9: параллельные агенты в запуске графа";

/** Клик по пилюле новости: в артборде это тост, не переход. */
export const HOME_RELEASE_NOTICE = "Открыты заметки о выпуске 0.9";

/**
 * Плитка папки из скрипта артборда. У этих пар нет токена в tokens.json:
 * «Без папки» — графит, курсовая — акцентный, остальные — палитра аватара.
 */
export type HomeFolderChoice = {
  id: string;
  name: string;
  hue: string;
  tint: string;
};

export const HOME_FOLDER_NONE: HomeFolderChoice = {
  id: "none",
  name: NO_FOLDER_NAME,
  hue: "var(--slate)",
  tint: "var(--slate-tint)",
};

/** Порядок и подписи — список «Где создать чат» на артборде. */
export const HOME_FOLDER_CHOICES: readonly HomeFolderChoice[] = [
  HOME_FOLDER_NONE,
  {
    id: "ml",
    name: "ML-курсовая",
    hue: "var(--accent)",
    tint: "var(--check-via)",
  },
  { id: "art", name: "Статья в журнал", hue: "var(--amber)", tint: "var(--amber-tint)" },
  { id: "dip", name: "Диплом", hue: "var(--csv)", tint: "var(--csv-tint)" },
  { id: "eng", name: "Английский B2", hue: "var(--rose)", tint: "var(--rose-tint)" },
];

/** Вопрос или ошибка на кадре Главной. Строка не ведёт на другой маршрут. */
export type HomeWaitRow = {
  id: string;
  title: string;
  detail: string;
  cta: "Ответить" | "Открыть";
  tone: "waiting" | "error";
};

export const HOME_WAITS: readonly HomeWaitRow[] = [
  {
    id: "w1",
    title: "Идеи для методологии",
    detail: "Аналитик ждёт подтверждения плана обзора",
    cta: "Ответить",
    tone: "waiting",
  },
  {
    id: "w2",
    title: "Проверка оформления по ГОСТ",
    detail: "Не удалось прочитать scan_2019_vak.pdf",
    cta: "Открыть",
    tone: "error",
  },
];

export type HomeRecentKind = "chat" | "run" | "document";

/** Четыре строки «Недавнего» начального кадра. Дальше артборд их не показывает. */
export type HomeRecentRow = {
  id: string;
  kind: HomeRecentKind;
  title: string;
  folderName: string;
  when: string;
  mark: "running" | "unread" | null;
  markTip: string | null;
};

export const HOME_RECENT: readonly HomeRecentRow[] = [
  {
    id: "r1",
    kind: "run",
    title: "Курсовая работа (стандарт)",
    folderName: "ML-курсовая",
    when: "сейчас",
    mark: "running",
    markTip: "Работает · шаг 3 из 5",
  },
  {
    id: "r2",
    kind: "chat",
    title: "Метрики качества ответов",
    folderName: "ML-курсовая",
    when: "14:20",
    mark: "unread",
    markTip: "Новый ответ",
  },
  {
    id: "r3",
    kind: "document",
    title: "Глава 1. Обзор литературы.md",
    folderName: "ML-курсовая",
    when: "13:05",
    mark: null,
    markTip: null,
  },
  {
    id: "r4",
    kind: "document",
    title: "Введение.md",
    folderName: "Статья в журнал",
    when: "11:40",
    mark: null,
    markTip: null,
  },
];

/** Вопрос человеку или ошибка из любой папки. */
export type WaitItem = {
  id: string;
  title: string;
  /** Что случилось: причина статуса. */
  detail: string;
  cta: "Ответить" | "Открыть";
  tone: "waiting" | "error";
  href: ScreenHref;
};

export type RecentKind = "chat" | "run" | "document";

/** Живой запуск или непрочитанный ответ. */
export type RecentMark = "running" | "unread";

/** Чат, запуск или документ, чтобы продолжить в один клик. */
export type RecentItem = {
  id: string;
  kind: RecentKind;
  title: string;
  folderName: string;
  when: string;
  href: ScreenHref;
  mark: RecentMark | null;
  /** Подсказка к лоадеру или точке. */
  markTip: string | null;
};

/** Имя запуска для подписи строки на главной. */
export type NamedGraph = {
  id: string;
  name: string;
};

/** Ход запуска, который главная показывает вместо имени чата. */
export type HomeRun = {
  chatId: string;
  graphId: string;
  /** Доля пройденного, 0–100. */
  progress: number;
  /** Ход словами, если известен шаг: «шаг 3 из 5». */
  stepLabel?: string;
};
