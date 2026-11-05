"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import type { InlineConfig } from "@/features/documents/components/inline-overlay";
import type {
  SideAssistant,
  SideChatConfig,
  SideChatOption,
} from "@/features/documents/components/side-chat/model";
import { selectChatSettings } from "@/features/documents/store/document-store";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { presetQueries } from "@/features/presets/api";

/** Чаты списка панели: из конфигурации и начатые в панели. */
export function useSideChats(config: SideChatConfig): SideChatOption[] {
  const localChats = useDocumentStore((state) => state.localChats);
  const chatSettings = useDocumentStore((state) => state.chatSettings);
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  return [
    ...config.chats,
    ...localChats.map((chat) => {
      const presetId = chatSettings[chat.id]?.presetId;
      const preset = presets.find((candidate) => candidate.id === presetId);
      return {
        ...chat,
        meta: (preset ?? config.defaultAssistant.preset).name,
      };
    }),
  ];
}

/** Название открытого чата или null, если открыт новый. */
export function useOpenChatTitle(config: SideChatConfig): string | null {
  const chatId = useDocumentStore((state) => state.chatId);
  const chats = useSideChats(config);
  return chats.find((chat) => chat.id === chatId)?.title ?? null;
}

/**
 * Ассистент открытого чата: выбранный в поле ввода, иначе свой у чата,
 * иначе ассистент по умолчанию. Совпадающий с ассистентом папки подписан.
 */
export function useChatAssistant(
  config: SideChatConfig,
  chatPresetId?: string
): SideAssistant {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const chosen = useDocumentStore(
    (state) => selectChatSettings(state).presetId
  );
  const presetId = chosen ?? chatPresetId;
  const preset =
    presets.find((candidate) => candidate.id === presetId) ??
    config.defaultAssistant.preset;
  const { folderAssistant } = config;
  return {
    preset,
    note:
      folderAssistant?.presetId === preset.id
        ? folderAssistant.note
        : undefined,
  };
}

/** Инлайн-редактор отправляет вопросы в чат, открытый в панели. */
export function useInlineConfig(
  config: SideChatConfig,
  {
    quotePath,
    defaultQuestion,
  }: Pick<InlineConfig, "quotePath" | "defaultQuestion">
): InlineConfig {
  const title = useOpenChatTitle(config);
  const assistant = useChatAssistant(config);
  const preset = config.defaultAssistant.preset;
  return {
    quotePath,
    defaultQuestion,
    assistantName: preset.name,
    assistant: {
      name: preset.name,
      initial: preset.initial,
      tint: preset.avatar.tint,
      color: preset.avatar.color,
    },
    sendToChatLabel: title
      ? `Отправить в чат «${title}»`
      : `Отправить в новый чат · ${assistant.preset.name}`,
  };
}
