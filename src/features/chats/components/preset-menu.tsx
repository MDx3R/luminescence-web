"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import type { RefObject } from "react";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { assistantChanges, orchestratorName } from "@/features/chats/assistant";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { PresetOptions } from "@/features/chats/components/preset-options";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";

/** Оркестратор в поле ввода; точка — его настройки изменены в этом чате. */
export function PresetMenu({
  anchor,
}: {
  anchor: RefObject<HTMLElement | null>;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const assistant = useChatStore((state) => state.assistant);
  const openPanel = useChatStore((state) => state.openPanel);
  const preset = presetOrDefault(presets, assistant.presetId);
  const name = orchestratorName(preset);
  const modified = assistantChanges(assistant, preset).length > 0;

  return (
    <Menu>
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={`Оркестратор: ${name}`}
        tooltip="Оркестратор"
        className="max-w-[220px] gap-1.5 rounded-full pr-2 pl-[5px] text-foreground"
      >
        <EntityAvatar
          size="2xs"
          initial={preset.initial}
          color={preset.avatar.color}
          tint={preset.avatar.tint}
        />
        <span className="truncate">{name}</span>
        {modified && (
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full bg-warning"
          />
        )}
        <ChevronDown aria-hidden className="size-3 text-subtle-foreground" />
      </ComposerChip>
      <MenuContent
        anchor={anchor}
        side="top"
        align="end"
        aria-label="Оркестратор"
        className="w-80"
      >
        <PresetOptions />
        <MenuSeparator />
        <MenuItem onClick={() => openPanel("assistant")}>
          <span className="inline-flex w-6 justify-center text-muted-foreground">
            <SlidersHorizontal className="size-4 stroke-[1.95]" />
          </span>
          Настройки чата
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
