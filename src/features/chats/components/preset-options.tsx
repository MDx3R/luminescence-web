"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { orchestratorName } from "@/features/chats/assistant";
import { groupOrchestratorPresets } from "@/features/chats/preset-groups";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { presetQueries } from "@/features/presets/api";
import { PresetRadioItems } from "@/features/presets/components/preset-radio-items";

/**
 * Пресеты в меню чата: выбор начинает ассистента заново с пресета.
 * У поля ввода список с группами, во вкладке панели он остаётся плоским.
 */
export function PresetOptions({
  grouped = false,
  query = "",
}: {
  /** Меню у поля ввода: группы «Недавние» и категории. Панель остаётся плоской. */
  grouped?: boolean;
  query?: string;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const presetId = useChatStore((state) => state.assistant.presetId);
  const applyPreset = useChatStore((state) => state.applyPreset);
  const groups = grouped
    ? groupOrchestratorPresets(presets, presetId, query, orchestratorName)
    : undefined;

  return (
    <PresetRadioItems
      value={presetId}
      onSelect={applyPreset}
      nameOf={orchestratorName}
      groups={groups}
    />
  );
}
