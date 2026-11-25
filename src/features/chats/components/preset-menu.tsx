"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { type RefObject, useState } from "react";

import { Icon } from "@/components/icon";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { LibraryOriginIcon } from "@/features/agents/glyphs";
import { assistantChanges, orchestratorName } from "@/features/chats/assistant";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { PresetOptions } from "@/features/chats/components/preset-options";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";
import { routes } from "@/lib/routes";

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
  const [query, setQuery] = useState("");

  return (
    <Menu
      onOpenChange={(open) => {
        if (!open) setQuery("");
      }}
    >
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={`Оркестратор: ${name}`}
        tooltip="Оркестратор"
        className="text-foreground max-w-[220px] gap-1.5 rounded-full pr-2 pl-[5px]"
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
            className="bg-warning size-1.5 shrink-0 rounded-full"
          />
        )}
        <Icon
          name="chevron-down"
          size="sm"
          className="text-subtle-foreground"
          aria-hidden
        />
      </ComposerChip>
      <MenuContent
        anchor={anchor}
        side="top"
        align="end"
        aria-label="Оркестратор"
        className="w-80 p-0"
      >
        <label className="border-separator text-subtle-foreground flex h-10 shrink-0 items-center gap-2 border-b px-3">
          <Icon name="search" size="md" className="shrink-0" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Escape") event.stopPropagation();
            }}
            placeholder="Найти агента"
            aria-label="Поиск агента"
            className="text-body text-foreground placeholder:text-edge min-w-0 flex-1 bg-transparent outline-none focus-visible:outline-none"
          />
        </label>
        <div className="max-h-80 overflow-y-auto px-1.5 pt-0.5 pb-1.5">
          <PresetOptions grouped query={query} />
        </div>
        <div className="px-1.5 pb-1.5">
          <MenuSeparator />
          <MenuLinkItem href={routes.library}>
            <span className="text-muted-foreground inline-flex w-6 justify-center">
              <LibraryOriginIcon className="size-4" strokeWidth={1.95} />
            </span>
            <span className="flex-1">Библиотека агентов</span>
            <span className="text-edge text-ui-meta">{presets.length}</span>
          </MenuLinkItem>
          <MenuItem onClick={() => openPanel("model")}>
            <span className="text-muted-foreground inline-flex w-6 justify-center">
              <Icon name="sliders-horizontal" size="md" />
            </span>
            Настройки чата
          </MenuItem>
        </div>
      </MenuContent>
    </Menu>
  );
}
