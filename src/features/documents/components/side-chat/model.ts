import type { EditNote } from "@/features/chats/components/file-edits";
import type { FileEdit } from "@/features/chats/model";
import type { Preset } from "@/features/presets/model";

/** Чат в списке панели: название и кто в нём отвечает. */
export type SideChatOption = { id: string; title: string; meta: string };

/** Ассистент панели: пресет и подпись рядом с именем в ответах. */
export type SideAssistant = { preset: Preset; note?: string };

/** Правки файлов в ответах: что откачено и как откатить. */
export type SideChatEdits = {
  reverted: ReadonlySet<string>;
  onToggleRevert: (edit: FileEdit) => void;
  noteFor?: (edit: FileEdit) => EditNote | undefined;
};

/**
 * Чем панель рядом с документом отличается у документа папки и
 * у источника: список чатов, ассистент по умолчанию, подписи.
 */
export type SideChatConfig = {
  /** Подпись списка чатов: «Чаты папки ML-курсовая». */
  caption: string;
  chats: SideChatOption[];
  /** Ассистент нового чата и пустой панели. */
  defaultAssistant: SideAssistant;
  /** Подпись под ассистентом в пустой панели. */
  emptyNote: string;
  /** Подпись ассистента, который совпадает с ассистентом папки. */
  folderAssistant?: { presetId: string; note: string };
  emptyHint: string;
  placeholder: { chat: string; newChat: string };
  /** Источники чата: подпись чипа, пока ничего не выбрано, и что уже в контексте. */
  sources: { label: string; tooltip: string; notice: string };
  /** Что делает ассистент, пока ответа нет: «Ищет по источникам папки…». */
  searching: string;
  edits: SideChatEdits;
};
