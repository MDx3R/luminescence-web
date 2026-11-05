"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { MenuRadioGroup, MenuRadioItem } from "@/components/ui/menu";
import { getModelOption } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import type { Preset } from "@/features/presets/model";

/** Пресеты в меню: аватар, название, роль и модель по умолчанию. */
export function PresetRadioItems({
  value,
  onSelect,
  nameOf = (preset) => preset.name,
}: {
  value: string;
  onSelect: (preset: Preset) => void;
  /** Подпись в меню. На экране чата у пресета по умолчанию короткое имя. */
  nameOf?: (preset: Preset) => string;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());

  return (
    <MenuRadioGroup
      value={value}
      onValueChange={(next) => {
        const preset = presets.find((candidate) => candidate.id === next);
        if (preset) onSelect(preset);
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
            <span className="font-medium">{nameOf(preset)}</span>
            <span className="text-caption text-subtle-foreground">
              {preset.role} · {getModelOption(preset.model).shortName}
            </span>
          </span>
        </MenuRadioItem>
      ))}
    </MenuRadioGroup>
  );
}
