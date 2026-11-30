"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type RefObject, useState } from "react";

import { Icon } from "@/components/icon";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";
import { assistantChanges, orchestratorName } from "@/features/chats/assistant";
import { AgentPicker } from "@/features/chats/components/agent-picker";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { groupOrchestratorPresets } from "@/features/chats/preset-groups";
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
  const applyPreset = useChatStore((state) => state.applyPreset);
  const openPanel = useChatStore((state) => state.openPanel);
  const preset = presetOrDefault(presets, assistant.presetId);
  const name = orchestratorName(preset);
  const modified = assistantChanges(assistant, preset).length > 0;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pickerGroups = groupOrchestratorPresets(
    presets,
    assistant.presetId,
    query,
    orchestratorName
  ).map((group) => ({
    label: group.title,
    items: group.presets.map((item) => ({
      id: item.id,
      letter: item.initial,
      name: orchestratorName(item),
      meta: item.role,
      color: item.avatar.color,
      tint: item.avatar.tint,
      selected: item.id === assistant.presetId,
    })),
  }));

  return (
    <Menu
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setQuery("");
      }}
    >
      <ComposerChip
        render={<MenuTrigger />}
        tooltip="Оркестратор"
        className="max-w-[220px] gap-1.5 rounded-full pr-2 pl-[5px] text-ink"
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
            className="size-1.5 shrink-0 rounded-full bg-wait"
          />
        )}
        <Icon
          name="chevron-down"
          size="sm"
          className="text-subtle"
          aria-hidden
        />
      </ComposerChip>
      <MenuContent
        anchor={anchor}
        side="top"
        align="end"
        aria-label="Оркестратор"
        className="w-80 border-0 bg-transparent p-0 shadow-none"
      >
        <AgentPicker
          label="Оркестратор"
          query={query}
          onQueryChange={setQuery}
          groups={pickerGroups}
          onSelect={(id) => {
            const selected = presets.find((candidate) => candidate.id === id);
            if (selected) applyPreset(selected);
            setOpen(false);
          }}
          onOpenLibrary={() => {
            setOpen(false);
            router.push(routes.library);
          }}
          onOpenChatSettings={() => {
            setOpen(false);
            openPanel("model");
          }}
        />
      </MenuContent>
    </Menu>
  );
}
