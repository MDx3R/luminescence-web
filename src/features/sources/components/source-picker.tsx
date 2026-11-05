"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import type { ComponentProps, ReactNode } from "react";

import { SourcesIcon } from "@/components/icons";
import {
  PopoverClose,
  PopoverContent,
  PopoverTitle,
} from "@/components/ui/popover";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { sourceQueries } from "@/features/sources/api";
import { SelectionEditor } from "@/features/sources/components/selection-editor";
import type { SourceSelection } from "@/features/sources/model";
import {
  type SelectionItem,
  describeSelection,
  selectedSources,
  selectionSize,
} from "@/features/sources/selection";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { DOCUMENT_FORMS, ITEM_FORMS, SOURCE_FORMS } from "@/lib/word-forms";

/** Подписи выбора для кнопки, которая открывает окно источников. */
export function useSelectionSummary(selection: SourceSelection) {
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());

  const size = selectionSize(selection);
  const matched = selectedSources(sources, selection, scopes);
  const library = selection.mode === "library";
  /** «Выбранные», но ничего не отмечено: ассистент ответит без источников. */
  const empty = !library && size === 0;

  return {
    library,
    empty,
    matched,
    label: library
      ? "Вся библиотека"
      : empty
        ? "Источники не выбраны"
        : describeSelection(selection, scopes, sources),
    tooltip: library
      ? "вся библиотека"
      : formatCount(matched.length, DOCUMENT_FORMS),
  };
}

type SourcePickerPopupProps = Pick<
  ComponentProps<typeof PopoverContent>,
  "anchor" | "side" | "align"
> & {
  title: string;
  subtitle: string;
  /** Строка под переключателем режима: например, документы папки. */
  notice?: ReactNode;
  /** Подпись режима «вся библиотека». В чате макет говорит «Все источники». */
  libraryModeLabel?: string;
  /** Кнопка сброса выбора. В чате макет говорит «Сбросить». */
  clearLabel?: string;
  selection: SourceSelection;
  onModeChange: (mode: SourceSelection["mode"]) => void;
  onToggle: (item: SelectionItem) => void;
  onClear: () => void;
};

/**
 * Окно выбора источников: вся библиотека или выбранные области, теги
 * и документы. Переключение режима выбор не стирает.
 */
export function SourcePickerPopup({
  title,
  subtitle,
  notice,
  libraryModeLabel = "Вся библиотека",
  clearLabel = "Очистить",
  selection,
  onModeChange,
  onToggle,
  onClear,
  ...positioning
}: SourcePickerPopupProps) {
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const { data: tags } = useSuspenseQuery(sourceQueries.tags());

  const size = selectionSize(selection);
  const matched = selectedSources(sources, selection, scopes);
  const library = selection.mode === "library";
  const empty = !library && size === 0;
  const summary = library
    ? `Поиск по всей библиотеке · ${formatCount(sources.length, SOURCE_FORMS)}`
    : empty
      ? "Ничего не выбрано: ассистент ответит без ваших источников"
      : `${formatCount(size, ITEM_FORMS)} в объединении → ${formatCount(matched.length, SOURCE_FORMS)}`;

  return (
    <PopoverContent {...positioning} className="max-h-[600px] w-[384px]">
      <div className="flex shrink-0 flex-col gap-2.5 border-b border-separator p-3 pb-2.5">
        <div className="flex items-baseline gap-2">
          <PopoverTitle className="shrink-0">{title}</PopoverTitle>
          <span className="truncate text-meta text-subtle-foreground">
            {subtitle}
          </span>
        </div>
        <SegmentedControl<SourceSelection["mode"]>
          label="Режим"
          value={selection.mode}
          onValueChange={onModeChange}
          options={[
            {
              value: "library",
              label: libraryModeLabel,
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
      {notice}
      {library ? (
        <LibraryModeNote
          total={sources.length}
          savedSelection={
            size > 0 ? describeSelection(selection, scopes, sources) : null
          }
          onRestore={() => onModeChange("custom")}
        />
      ) : (
        <SelectionEditor
          selection={selection}
          onToggle={onToggle}
          sources={sources}
          scopes={scopes}
          tags={tags}
        />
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
            onClick={onClear}
            className="h-7 cursor-pointer rounded-md px-2 text-label text-muted-foreground hover:bg-hover"
          >
            {clearLabel}
          </button>
        )}
        <PopoverClose className="h-7 cursor-pointer rounded-md bg-foreground px-3 text-label font-medium text-background hover:bg-foreground/85">
          Готово
        </PopoverClose>
      </div>
    </PopoverContent>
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
