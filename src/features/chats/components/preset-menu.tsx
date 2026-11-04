"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import type { RefObject } from "react";

import { NodePropertiesIcon } from "@/components/icons";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { assistantChanges } from "@/features/chats/assistant";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { PresetOptions } from "@/features/chats/components/preset-options";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";

/** Пресет ассистента в поле ввода; точка — ассистент изменён в чате. */
export function PresetMenu({
  anchor,
}: {
  anchor: RefObject<HTMLElement | null>;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const assistant = useChatStore((state) => state.assistant);
  const openPanel = useChatStore((state) => state.openPanel);
  const preset = presetOrDefault(presets, assistant.presetId);
  const modified = assistantChanges(assistant, preset).length > 0;

  return (
    <Menu>
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={`Пресет ассистента: ${preset.name}`}
        tooltip="Пресет ассистента"
        className="max-w-[220px] gap-1.5 pl-[5px] text-foreground"
      >
        <EntityAvatar
          size="2xs"
          initial={preset.initial}
          color={preset.avatar.color}
          tint={preset.avatar.tint}
        />
        <span className="truncate">{preset.name}</span>
        {modified && (
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full bg-warning"
          />
        )}
        <ChevronDown aria-hidden className="size-3 text-muted-foreground" />
      </ComposerChip>
      <MenuContent
        anchor={anchor}
        side="top"
        align="end"
        aria-label="Пресет ассистента"
        className="w-80"
      >
        <PresetOptions />
        <MenuSeparator />
        <MenuItem onClick={() => openPanel("assistant")}>
          <span className="inline-flex w-[22px] justify-center text-muted-foreground">
            <NodePropertiesIcon className="size-[15px]" />
          </span>
          Настроить ассистента этого чата
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
