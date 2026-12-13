import type { ScreenHref } from "@/shared/config/routes";

/** Сколько строк в «Недавнем»: полные списки остаются в сайдбаре. */
export const RECENT_LIMIT = 4;

/** Чаты вне папок в выборе «где создать» и в подписи строки. */
export const NO_FOLDER_NAME = "Без папки";

/** Одна новость о выпуске над приветствием (Home.dc.html@97e716f). */
export const HOME_NEWS = "Новое в 0.9: параллельные агенты в одном чате";

/** Клик по пилюле новости: в артборде это тост, не переход. */
export const HOME_RELEASE_NOTICE = "Открыты заметки о выпуске 0.9";

export type HomeFolderTone =
  "accent" | "teal" | "csv" | "amber" | "danger" | "rose" | "tag" | "slate";

/** Плитка папки для выбора «Где создать чат» на главной. */
export type HomeFolderChoice = {
  id: string;
  name: string;
  tone: HomeFolderTone;
  hue: string;
  tint: string;
};

export type HomeAgentTone = "folder" | "accent" | "teal" | "amber";

/** Выбор агента в композере на главной. */
export type HomeAgentChoice = {
  id: string;
  name: string;
  letter: string;
  tone: HomeAgentTone;
};

/** Причина попадания чата в блок «Ждёт вас». */
export type HomeWaitReason = "answer" | "confirm" | "edits" | "error";

/** Вопрос агента, подтверждение, правки или ошибка из любой папки. */
export type HomeWaitItem = {
  id: string;
  title: string;
  /** Что случилось: причина статуса. */
  what: string;
  cta: "Ответить" | "Открыть";
  tone: "waiting" | "error";
  reason: HomeWaitReason;
  href: ScreenHref;
};

/** В «Недавнем» показываются только чаты и документы (запуски графов удалены). */
export type HomeRecentKind = "chat" | "document";

/** Индикатор строки «Недавнего»: агент работает или есть новый ответ. */
export type HomeRecentStatus = "working" | "new";

/** Чат или документ, чтобы продолжить работу в один клик. */
export type HomeRecentItem = {
  id: string;
  kind: HomeRecentKind;
  title: string;
  folderId: string;
  folderName: string;
  when: string;
  href: ScreenHref;
  status: HomeRecentStatus | null;
  statusTip: string | null;
};

/**
 * Проекция чата для чистых селекторов главной.
 * Описана локально, чтобы entities/home не импортировал соседние entities.
 */
export type HomeChatSnapshot = {
  id: string;
  title: string;
  folderId: string | null;
  folderName: string | null;
  lastActivityAt: string | null;
  status: "idle" | "working" | "new" | "waiting" | "error";
  waitReason?: HomeWaitReason;
  statusDetail?: string | null;
  workingTip?: string | null;
};

/**
 * Проекция документа для чистых селекторов главной.
 * Описана локально, чтобы entities/home не импортировал соседние entities.
 */
export type HomeDocumentSnapshot = {
  id: string;
  title: string;
  folderId: string | null;
  folderName: string | null;
  updatedAt: string | null;
};

/** Полная лента главной страницы, приходящая из запроса. */
export type HomeFeed = {
  waits: HomeWaitItem[];
  recent: HomeRecentItem[];
  folders: HomeFolderChoice[];
  agents: HomeAgentChoice[];
  news: {
    text: string;
    releaseNotice: string;
  };
};
