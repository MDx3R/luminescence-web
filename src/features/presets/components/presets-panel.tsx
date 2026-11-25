"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { Icon } from "@/components/icon";
import {
  SidebarPanel,
  sidebarRowClassName,
} from "@/components/sidebar/sidebar-panel";
import { ContextMenu } from "@/components/ui/context-menu";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import { NewBadge } from "@/components/ui/new-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getModelOption } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import type { Preset } from "@/features/presets/model";
import { usePresetMenu } from "@/features/presets/use-preset-menu";
import { cn } from "@/lib/utils";
import { useCreateDialogStore } from "@/stores/create-dialog";
import { usePresetPanelsStore } from "@/stores/presets";

export function PresetsPanel() {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const openCreate = useCreateDialogStore((state) => state.openCreate);

  return (
    <SidebarPanel
      actions={
        <>
          <IconButton label="Новый пресет" onClick={openCreate}>
            <Icon name="presets" size="md" />
          </IconButton>
          <IconButton label="Поиск пресетов">
            <Icon name="search" size="md" />
          </IconButton>
        </>
      }
    >
      <div className="flex flex-col gap-px">
        {presets.map((preset) => (
          <PresetRow key={preset.id} preset={preset} />
        ))}
      </div>
    </SidebarPanel>
  );
}

/** Строка пресета: открывает редактор справа, текущий экран остаётся. */
function PresetRow({ preset }: { preset: Preset }) {
  const menu = usePresetMenu(preset);
  const editing = usePresetPanelsStore(
    (state) => state.editingId === preset.id
  );
  const openPreset = usePresetPanelsStore((state) => state.openPreset);

  return (
    <ContextMenu title={`Пресет · ${preset.name}`} entries={menu}>
      <button
        type="button"
        aria-current={editing ? "true" : undefined}
        onClick={() => openPreset(preset.id)}
        className={cn(
          sidebarRowClassName,
          "gap-[9px] px-2 py-[7px] aria-[current=true]:bg-hover"
        )}
      >
        <EntityAvatar
          size="lg"
          initial={preset.initial}
          color={preset.avatar.color}
          tint={preset.avatar.tint}
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">{preset.name}</span>
          <span className="text-caption text-subtle-foreground truncate">
            {preset.category} · {getModelOption(preset.model).shortName}
          </span>
        </span>
        {preset.isNew && <NewBadge />}
        {preset.publication && (
          <Tooltip>
            <TooltipTrigger
              render={<span />}
              aria-label="Опубликован в библиотеке"
              className="inline-flex text-accent"
            >
              <Icon name="globe" size="md" />
            </TooltipTrigger>
            <TooltipContent align="end">
              Опубликован в библиотеке
            </TooltipContent>
          </Tooltip>
        )}
      </button>
    </ContextMenu>
  );
}
