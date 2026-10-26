"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { MenuRadioGroup, MenuRadioItem } from "@/components/ui/menu";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { getModelOption } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";

/**
 * Пресеты в меню: выбор начинает ассистента чата заново с пресета. Один
 * список на два меню — в поле ввода и во вкладке «Ассистент» панели.
 */
export function PresetOptions() {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const presetId = useChatStore((state) => state.assistant.presetId);
  const applyPreset = useChatStore((state) => state.applyPreset);

  return (
    <MenuRadioGroup
      value={presetId}
      onValueChange={(value) => {
        const preset = presets.find((candidate) => candidate.id === value);
        if (preset) applyPreset(preset);
      }}
    >
      {presets.map((preset) => (
        <MenuRadioItem key={preset.id} value={preset.id}>
          <EntityAvatar
            size="sm"
            initial={preset.initial}
            color={preset.avatar.color}
            tint={preset.avatar.tint}
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-medium">{preset.name}</span>
            <span className="text-caption text-subtle-foreground">
              {preset.role} · {getModelOption(preset.model).shortName}
            </span>
          </span>
        </MenuRadioItem>
      ))}
    </MenuRadioGroup>
  );
}
