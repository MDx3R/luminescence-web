"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { type RefObject, useState } from "react";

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
        className="w-80 p-0"
      >
        <label className="flex h-10 shrink-0 items-center gap-2 border-b border-separator px-3 text-subtle-foreground">
          <Search aria-hidden className="size-4 shrink-0 stroke-[1.95]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Escape") event.stopPropagation();
            }}
            placeholder="Найти агента"
            aria-label="Поиск агента"
            className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-edge focus-visible:outline-none"
          />
        </label>
        <div className="max-h-80 overflow-y-auto px-1.5 pt-0.5 pb-1.5">
          <PresetOptions grouped query={query} />
        </div>
        <div className="px-1.5 pb-1.5">
          <MenuSeparator />
          <MenuLinkItem href={routes.library}>
            <span className="inline-flex w-6 justify-center text-muted-foreground">
              <LibraryOriginIcon className="size-4" strokeWidth={1.95} />
            </span>
            <span className="flex-1">Библиотека агентов</span>
            <span className="text-ui-meta text-edge">{presets.length}</span>
          </MenuLinkItem>
          <MenuItem onClick={() => openPanel("model")}>
            <span className="inline-flex w-6 justify-center text-muted-foreground">
              <SlidersHorizontal className="size-4 stroke-[1.95]" />
            </span>
            Настройки чата
          </MenuItem>
        </div>
      </MenuContent>
    </Menu>
  );
}
