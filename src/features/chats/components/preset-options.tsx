"use client";

import { orchestratorName } from "@/features/chats/assistant";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { PresetRadioItems } from "@/features/presets/components/preset-radio-items";

/**
 * Пресеты в меню: выбор начинает ассистента чата заново с пресета. Один
 * список на два меню — в поле ввода и во вкладке «Ассистент» панели.
 */
export function PresetOptions() {
  const presetId = useChatStore((state) => state.assistant.presetId);
  const applyPreset = useChatStore((state) => state.applyPreset);

  return (
    <PresetRadioItems
      value={presetId}
      onSelect={applyPreset}
      nameOf={orchestratorName}
    />
  );
}
