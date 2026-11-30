"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { type ComponentProps, type ReactNode, useState } from "react";

import { PopoverContent } from "@/components/ui/popover";
import { sourceQueries } from "@/features/sources/api";
import { SourcePickerPanel } from "@/features/sources/components/source-picker-panel";
import type { SourceSelection } from "@/features/sources/model";
import {
  type SelectionItem,
  describeSelection,
  selectedSources,
  selectionSize,
} from "@/features/sources/selection";
import { formatCount } from "@/lib/plural";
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
  selection,
  onModeChange,
  onToggle,
  onClear,
  ...positioning
}: SourcePickerPopupProps) {
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const { data: tags } = useSuspenseQuery(sourceQueries.tags());

  const [query, setQuery] = useState("");
  const size = selectionSize(selection);
  const matched = selectedSources(sources, selection, scopes);
  const library = selection.mode === "library";
  const empty = !library && size === 0;
  const summary = library
    ? `Поиск по всей библиотеке · ${formatCount(sources.length, SOURCE_FORMS)}`
    : empty
      ? "Ничего не выбрано: ассистент ответит без ваших источников"
      : `${formatCount(size, ITEM_FORMS)} в объединении → ${formatCount(matched.length, SOURCE_FORMS)}`;

  const q = query.trim().toLowerCase();
  const filteredScopes = scopes.filter((scope) =>
    scope.name.toLowerCase().includes(q)
  );
  const filteredTags = tags.filter((tag) => tag.toLowerCase().includes(q));

  return (
    <PopoverContent
      {...positioning}
      className="w-auto border-0 bg-transparent p-0 shadow-none"
    >
      <SourcePickerPanel
        label={title}
        query={query}
        onQueryChange={setQuery}
        allSelected={library}
        allCountLabel={formatCount(sources.length, SOURCE_FORMS)}
        onSelectAll={() => onModeChange("library")}
        areas={filteredScopes.map((scope) => ({
          id: scope.id,
          letter: scope.name.slice(0, 1).toUpperCase(),
          name: scope.name,
          count: sources.filter(
            (s) =>
              scope.anyOf.some((t) => s.tags.includes(t)) &&
              !scope.exclude.some((t) => s.tags.includes(t))
          ).length,
          selected: !library && selection.scopeIds.includes(scope.id),
        }))}
        onToggleArea={(id) => {
          if (library) onModeChange("custom");
          onToggle({ kind: "scope", id });
        }}
        tags={filteredTags.map((tag) => ({
          id: tag,
          name: tag,
          count: sources.filter((s) => s.tags.includes(tag)).length,
          selected: !library && selection.tags.includes(tag),
        }))}
        onToggleTag={(tag) => {
          if (library) onModeChange("custom");
          onToggle({ kind: "tag", tag });
        }}
        summaryText={summary}
        showReset={!library && size > 0}
        onReset={onClear}
      />
    </PopoverContent>
  );
}
