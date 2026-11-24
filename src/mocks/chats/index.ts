import type { ChatTranscript } from "@/features/chats/model";
import { ASK_CHATS } from "@/mocks/chats/ask-chats";
import { BIBLIOGRAPHY_CHAT } from "@/mocks/chats/bibliography";
import { FOLDER_CHATS } from "@/mocks/chats/folder-chats";
import { HOME_CHATS } from "@/mocks/chats/home-chats";
import { LOOSE_CHATS } from "@/mocks/chats/loose-chats";
import { SIDEBAR_CHATS } from "@/mocks/chats/sidebar-chats";
import { PRESETS } from "@/mocks/presets";

/** Переписка демо-чатов. */
export const CHAT_TRANSCRIPTS: ChatTranscript[] = [
  BIBLIOGRAPHY_CHAT,
  ...FOLDER_CHATS,
  ...HOME_CHATS,
  ...LOOSE_CHATS,
  ...ASK_CHATS,
  ...SIDEBAR_CHATS,
];

/** Переписка чата; новый чат — пресет по умолчанию, вся библиотека, пусто. */
export function findTranscript(chatId: string): ChatTranscript {
  const found = CHAT_TRANSCRIPTS.find(
    (transcript) => transcript.chatId === chatId
  );
  if (found) return found;
  const preset = PRESETS.find((candidate) => candidate.isDefault);
  if (!preset) throw new Error("Нет пресета по умолчанию");
  return {
    chatId,
    presetId: preset.id,
    sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
    attachedSourceIds: [],
    messages: [],
  };
}

export const VOICE_TRANSCRIPT =
  "Нужно ли указывать DOI, если у препринта на arXiv он есть?";
