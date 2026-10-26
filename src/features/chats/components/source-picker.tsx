"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import type { RefObject } from "react";

import { LayersIcon, SourcesIcon } from "@/components/icons";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { composerChipClassName } from "@/features/chats/components/composer-chip";
import { SelectionEditor } from "@/features/chats/components/selection-editor";
import type { SourceSelection } from "@/features/chats/model";
import {
  describeSelection,
  selectedSources,
  selectionSize,
} from "@/features/chats/source-selection";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { sourceQueries } from "@/features/sources/api";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";

const SOURCE_FORMS = ["источник", "источника", "источников"] as const;
const ITEM_FORMS = ["пункт", "пункта", "пунктов"] as const;

/**
 * Где ассистент ищет источники: вся библиотека или выбранные области, теги
 * и документы. Переключение режима выбор не стирает.
 */
export function SourcePicker({
  anchor,
}: {
  anchor: RefObject<HTMLElement | null>;
}) {
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const { data: tags } = useSuspenseQuery(sourceQueries.tags());
  const selection = useChatStore((state) => state.sources);
  const setSourceMode = useChatStore((state) => state.setSourceMode);
  const clearSelection = useChatStore((state) => state.clearSelection);

  const size = selectionSize(selection);
  const matched = selectedSources(sources, selection, scopes);
  const brief = describeSelection(selection, scopes, sources);
  const library = selection.mode === "library";
  const empty = !library && size === 0;

  const triggerLabel = library
    ? "Вся библиотека"
    : empty
      ? "Источники не выбраны"
      : brief;
  const summary = library
    ? `Поиск по всей библиотеке · ${formatCount(sources.length, SOURCE_FORMS)}`
    : empty
      ? "Ничего не выбрано: ассистент ответит без ваших источников"
      : `${formatCount(size, ITEM_FORMS)} в объединении → ${formatCount(matched.length, SOURCE_FORMS)}`;

  return (
    <Popover>
      <PopoverTrigger
        aria-label={
          library
            ? "Источники: вся библиотека"
            : `Источники: ${formatCount(matched.length, ["документ", "документа", "документов"])}`
        }
        className={cn(
          composerChipClassName,
          empty ? "text-caution" : "text-muted-foreground"
        )}
      >
        <LayersIcon className="size-3.5 text-source" />
        <span className="truncate">{triggerLabel}</span>
        <ChevronDown aria-hidden className="size-3 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent anchor={anchor} className="max-h-[600px] w-[384px]">
        <div className="flex shrink-0 flex-col gap-2.5 border-b border-separator p-3 pb-2.5">
          <div className="flex items-baseline gap-2">
            <PopoverTitle className="shrink-0">
              Источники для ответа
            </PopoverTitle>
            <span className="truncate text-meta text-subtle-foreground">
              для всех сообщений чата
            </span>
          </div>
          <SegmentedControl<SourceSelection["mode"]>
            label="Режим"
            value={selection.mode}
            onValueChange={setSourceMode}
            options={[
              {
                value: "library",
                label: "Вся библиотека",
                description: formatCount(sources.length, SOURCE_FORMS),
              },
              {
                value: "custom",
                label: "Выбранные",
                description:
                  size > 0
                    ? `${formatCount(size, ITEM_FORMS)} → ${matched.length}`
                    : "области, теги, документы",
              },
            ]}
            className="rounded-lg"
          />
        </div>
        {library ? (
          <LibraryModeNote
            total={sources.length}
            savedSelection={size > 0 ? brief : null}
            onRestore={() => setSourceMode("custom")}
          />
        ) : (
          <SelectionEditor sources={sources} scopes={scopes} tags={tags} />
        )}
        <div className="flex shrink-0 items-center gap-2 border-t border-separator px-3 py-[9px]">
          <span
            className={cn(
              "flex-1 text-label leading-[1.4]",
              empty ? "text-caution" : "text-muted-foreground"
            )}
          >
            {summary}
          </span>
          {!library && size > 0 && (
            <button
              type="button"
              onClick={clearSelection}
              className="h-7 cursor-pointer rounded-md px-2 text-label text-muted-foreground hover:bg-hover"
            >
              Очистить
            </button>
          )}
          <PopoverClose className="h-7 cursor-pointer rounded-md bg-foreground px-3 text-label font-medium text-background hover:bg-foreground/85">
            Готово
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function LibraryModeNote({
  total,
  savedSelection,
  onRestore,
}: {
  total: number;
  /** Подпись сохранённого выбора, к которому можно вернуться. */
  savedSelection: string | null;
  onRestore: () => void;
}) {
  return (
    <div className="flex flex-col gap-2.5 p-3.5 pb-4 text-ui leading-normal">
      <p className="flex gap-2.5">
        <SourcesIcon className="mt-px size-[18px] shrink-0 text-source" />
        Ассистент ищет по всем {total} источникам библиотеки: любые области
        знаний и теги. Отдельный выбор в этом режиме не применяется.
      </p>
      {savedSelection && (
        <div className="flex items-center gap-2 rounded-lg border border-separator bg-inset px-2.5 py-2">
          <span className="min-w-0 flex-1 text-label text-muted-foreground">
            Ваш выбор сохранён:{" "}
            <span className="text-foreground">{savedSelection}</span>
          </span>
          <button
            type="button"
            onClick={onRestore}
            className="h-[26px] shrink-0 cursor-pointer rounded-md border border-border-strong bg-surface px-2 text-label hover:bg-hover"
          >
            Вернуть
          </button>
        </div>
      )}
    </div>
  );
}
