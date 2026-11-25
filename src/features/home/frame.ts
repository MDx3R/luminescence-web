import { canSend, greeting } from "@/features/home/feed";
import {
  HOME_FOLDER_CHOICES,
  HOME_FOLDER_NONE,
  HOME_WAITS,
  type HomeFolderChoice,
  type HomeWaitRow,
} from "@/features/home/model";

/**
 * Скрипт артборда фиксирует час 19, поэтому кадр говорит «Добрый вечер».
 * getNow в демо — 14:10, и подставлять его сюда значит разойтись с кадром.
 */
const HOME_FRAME_AT = "2026-10-25T19:00:00+03:00";

export function homeFrameGreeting(name: string): string {
  return greeting(HOME_FRAME_AT, name);
}

export function folderChoice(id: string): HomeFolderChoice {
  return HOME_FOLDER_CHOICES.find((item) => item.id === id) ?? HOME_FOLDER_NONE;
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

export function visibleHomeWaits(hidden: readonly string[]): HomeWaitRow[] {
  return HOME_WAITS.filter((item) => !hidden.includes(item.id));
}
