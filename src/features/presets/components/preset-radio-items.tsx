"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import {
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
} from "@/components/ui/menu";
import { NewBadge } from "@/components/ui/new-badge";
import { getModelOption } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import type { Preset } from "@/features/presets/model";

/** Пресеты в меню: аватар, название, роль и модель по умолчанию. */
export function PresetRadioItems({
  value,
  onSelect,
  nameOf = (preset) => preset.name,
  groups,
}: {
  value: string;
  onSelect: (preset: Preset) => void;
  /** Подпись в меню. На экране чата у пресета по умолчанию короткое имя. */
  nameOf?: (preset: Preset) => string;
  /**
   * Группы меню оркестратора чата. Без них список плоский: главная,
   * папка и панель настроек чата его не группируют.
   */
  groups?: { title: string; presets: Preset[] }[];
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());

  if (groups && groups.length === 0) {
    return (
      <p className="text-subtle px-2.5 py-3.5 text-ui">
        Ничего не нашлось
      </p>
    );
  }

  return (
    <MenuRadioGroup
      value={value}
      onValueChange={(next) => {
        const preset = presets.find((candidate) => candidate.id === next);
        if (preset) onSelect(preset);
      }}
    >
      {groups
        ? groups.map((group) => (
            <MenuGroup key={group.title}>
              <MenuGroupLabel className="text-ui-meta text-faint px-2 pt-2.5 pb-1 font-normal tracking-normal">
                {group.title}
              </MenuGroupLabel>
              {group.presets.map((preset) => (
                <PresetRadioRow
                  key={preset.id}
                  preset={preset}
                  name={nameOf(preset)}
                />
              ))}
            </MenuGroup>
          ))
        : presets.map((preset) => (
            <PresetRadioRow
              key={preset.id}
              preset={preset}
              name={nameOf(preset)}
            />
          ))}
    </MenuRadioGroup>
  );
}

function PresetRadioRow({ preset, name }: { preset: Preset; name: string }) {
  return (
    <MenuRadioItem value={preset.id}>
      <EntityAvatar
        size="sm"
        initial={preset.initial}
        color={preset.avatar.color}
        tint={preset.avatar.tint}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="truncate">{name}</span>
          {preset.isNew && <NewBadge />}
        </span>
        <span className="text-ui-meta text-subtle">
          {preset.role} · {getModelOption(preset.model).shortName}
        </span>
      </span>
    </MenuRadioItem>
  );
}
