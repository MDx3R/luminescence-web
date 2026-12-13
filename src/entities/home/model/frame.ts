import { canSend, greeting } from "@/entities/home/model/feed";
import {
  NO_FOLDER_NAME,
  type HomeFolderChoice,
  type HomeWaitItem,
} from "@/entities/home/model/types";

/**
 * Скрипт артборда Home.dc.html фиксирует час 19, поэтому кадр говорит «Добрый вечер».
 * getNow в демо — 14:10, и подставлять его сюда значит разойтись с кадром.
 */
const HOME_FRAME_AT = "2026-10-25T19:00:00+03:00";

export const HOME_FOLDER_NONE: HomeFolderChoice = {
  id: "none",
  name: NO_FOLDER_NAME,
  tone: "slate",
  hue: "var(--slate)",
  tint: "var(--slate-tint)",
};

export function homeFrameGreeting(name: string): string {
  return greeting(HOME_FRAME_AT, name);
}

export function folderChoice(
  id: string,
  folders: readonly HomeFolderChoice[]
): HomeFolderChoice {
  return folders.find((item) => item.id === id) ?? HOME_FOLDER_NONE;
}

/** Пустой текст чат не создаёт. Тост называет папку, не текст сообщения. */
export function createdChatNotice(
  draft: string,
  folderName: string
): string | null {
  if (!canSend(draft)) return null;
  return `Чат создан в «${folderName}»`;
}

export function openedNotice(title: string): string {
  return `Открыт «${title}»`;
}

/** Повторный клик по уже скрытой строке список не удлиняет. */
export function hideWait(hidden: readonly string[], id: string): string[] {
  return hidden.includes(id) ? [...hidden] : [...hidden, id];
}

export function visibleHomeWaits(
  waits: readonly HomeWaitItem[],
  hidden: readonly string[]
): HomeWaitItem[] {
  return waits.filter((item) => !hidden.includes(item.id));
}
