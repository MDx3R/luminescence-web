import type { ScreenHref } from "@/lib/routes";

/** Сколько строк в «Недавнем»: полные списки остаются в сайдбаре. */
export const RECENT_LIMIT = 4;

/** Чаты вне папок в выборе «где создать» и в подписи строки. */
export const NO_FOLDER_NAME = "Без папки";

/**
 * Папки в выборе «где создать», в порядке макета.
 * Цвета — пары токенов, ближайшие к плиткам макета.
 */
export const HOME_FOLDERS = [
  { id: "ml-coursework", tile: "bg-accent-tint text-accent" },
  { id: "journal-article", tile: "bg-warning-soft text-warning-foreground" },
  { id: "diploma", tile: "bg-success-soft text-success-ink" },
  { id: "english-b2", tile: "bg-info-tint text-unread" },
] as const;

/** «Без папки»: пара fill / muted. */
export const NO_FOLDER_TILE = "bg-separator text-muted-foreground";

/** Одна новость о выпуске над приветствием. */
export const HOME_NEWS = "Новое в 0.9: параллельные агенты в запуске графа";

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
