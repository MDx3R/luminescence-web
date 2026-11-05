"use client";

import { ChevronDown } from "lucide-react";
import type { RefObject } from "react";

import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { SourceBookIcon } from "@/features/chats/components/step-style";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import {
  SourcePickerPopup,
  useSelectionSummary,
} from "@/features/sources/components/source-picker";
import { cn } from "@/lib/utils";

/** Источники ответа в поле ввода: для всех сообщений чата. */
export function SourcePicker({
  anchor,
}: {
  anchor: RefObject<HTMLElement | null>;
}) {
  const selection = useChatStore((state) => state.sources);
  const setSourceMode = useChatStore((state) => state.setSourceMode);
  const toggleSelectionItem = useChatStore(
    (state) => state.toggleSelectionItem
  );
  const clearSelection = useChatStore((state) => state.clearSelection);
  const summary = useSelectionSummary(selection);

  return (
    <Popover>
      <ComposerChip
        render={<PopoverTrigger />}
        aria-label={`Источники: ${summary.label}`}
        tooltip={`Источники: ${summary.tooltip}`}
        className={cn(
          "rounded-full",
          summary.empty ? "text-caution" : "text-muted-foreground"
        )}
      >
        <SourceBookIcon
          strokeWidth={1.95}
          className="size-4 text-muted-foreground"
        />
        <span className="truncate">{summary.label}</span>
        <ChevronDown aria-hidden className="size-3 text-subtle-foreground" />
      </ComposerChip>
      <SourcePickerPopup
        anchor={anchor}
        side="top"
        title="Источники для ответа"
        subtitle="для всех сообщений чата"
        selection={selection}
        onModeChange={setSourceMode}
        onToggle={toggleSelectionItem}
        onClear={clearSelection}
      />
    </Popover>
  );
}
