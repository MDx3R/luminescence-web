import { selectHomeRecent, selectHomeWaits } from "@/entities/home/model/feed";
import { HOME_FOLDER_NONE } from "@/entities/home/model/frame";
import {
  HOME_NEWS,
  HOME_RELEASE_NOTICE,
  RECENT_LIMIT,
  type HomeAgentChoice,
  type HomeChatSnapshot,
  type HomeDocumentSnapshot,
  type HomeFeed,
  type HomeFolderChoice,
  type HomeRecentItem,
  type HomeWaitItem,
} from "@/entities/home/model/types";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";

/** Порядок и подписи — список «Где создать чат» на артборде Home.dc.html@37f6649. */
export const HOME_FOLDER_CHOICES: readonly HomeFolderChoice[] = [
  HOME_FOLDER_NONE,
  {
    id: "ml-coursework",
    name: "ML-курсовая",
    tone: "accent",
    hue: "var(--accent)",
    tint: "var(--accent-tint)",
  },
  {
    id: "journal-article",
    name: "Статья в журнал",
    tone: "amber",
    hue: "var(--amber)",
    tint: "var(--amber-tint)",
  },
  {
    id: "thesis",
    name: "Диплом",
    tone: "csv",
    hue: "var(--csv)",
    tint: "var(--csv-tint)",
  },
  {
    id: "english-b2",
    name: "Английский B2",
    tone: "rose",
    hue: "var(--rose)",
    tint: "var(--rose-tint)",
  },
];

/** Агенты в композере на артборде Home.dc.html@37f6649. */
export const HOME_AGENTS: readonly HomeAgentChoice[] = [
  { id: "universal", name: "Универсальный", letter: "У", tone: "folder" },
  { id: "sv", name: "Научный руководитель", letter: "Н", tone: "accent" },
  { id: "mt", name: "Методолог", letter: "М", tone: "teal" },
  { id: "nc", name: "Нормоконтролёр", letter: "К", tone: "amber" },
];

/** Ожидающие действия и ошибки на артборде Home.dc.html@37f6649 (все ссылки ведут на реальные чаты). */
export const HOME_WAITS: readonly HomeWaitItem[] = [
  {
    id: "w1",
    title: "Идеи для методологии",
    what: "Аналитик ждёт подтверждения плана обзора",
    cta: "Ответить",
    tone: "waiting",
    reason: "confirm",
    href: routes.chat("chat-methodology"),
  },
  {
    id: "w2",
    title: "Проверка оформления по ГОСТ",
    what: "Не удалось прочитать scan_2019_vak.pdf",
    cta: "Открыть",
    tone: "error",
    reason: "error",
    href: routes.chat("chat-gost-error"),
  },
];

/**
 * Четыре строки «Недавнего» начального кадра Home.dc.html@37f6649.
 * Все ссылки ведут на реальные чаты и документы в мок-графе.
 */
export const HOME_RECENT: readonly HomeRecentItem[] = [
  {
    id: "r1",
    kind: "chat",
    title: "Курсовая работа: структура и план",
    folderId: "ml-coursework",
    folderName: "ML-курсовая",
    when: "сейчас",
    href: routes.chat("chat-gost-arxiv"),
    status: "working",
    statusTip: "Работает · шаг 3 из 5",
  },
  {
    id: "r2",
    kind: "chat",
    title: "Метрики качества ответов",
    folderId: "ml-coursework",
    folderName: "ML-курсовая",
    when: "14:20",
    href: routes.chat("chat-metrics"),
    status: "new",
    statusTip: "Новый ответ",
  },
  {
    id: "r3",
    kind: "document",
    title: "Глава 1. Обзор литературы.md",
    folderId: "ml-coursework",
    folderName: "ML-курсовая",
    when: "13:05",
    href: routes.document("chapter-1"),
    status: null,
    statusTip: null,
  },
  {
    id: "r4",
    kind: "document",
    title: "Введение.md",
    folderId: "journal-article",
    folderName: "Статья в журнал",
    when: "11:40",
    href: routes.document("intro"),
    status: null,
    statusTip: null,
  },
];

/** Строит ленту главной из чатов/документов либо возвращает фикстуру артборда. */
export function buildMockHomeFeed(
  chats?: readonly HomeChatSnapshot[],
  documents?: readonly HomeDocumentSnapshot[]
): HomeFeed {
  const now = getNow();
  const waits = chats ? selectHomeWaits(chats) : [...HOME_WAITS];
  const recent =
    chats || documents
      ? selectHomeRecent(chats ?? [], documents ?? [], now, RECENT_LIMIT)
      : HOME_RECENT.slice(0, RECENT_LIMIT);

  return {
    waits,
    recent,
    folders: [...HOME_FOLDER_CHOICES],
    agents: [...HOME_AGENTS],
    news: {
      text: HOME_NEWS,
      releaseNotice: HOME_RELEASE_NOTICE,
    },
  };
}
