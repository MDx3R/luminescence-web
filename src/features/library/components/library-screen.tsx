"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { ChipRadioGroup } from "@/components/ui/chip-radio-group";
import { IconButton } from "@/components/ui/icon-button";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import {
  categoryChips,
  filterPresets,
  itemKey,
} from "@/features/library/catalog";
import { LibraryCard } from "@/features/library/components/library-card";
import { LibrarySheet } from "@/features/library/components/library-sheet";
import { useItemActions, useLibraryCatalogs } from "@/features/library/hooks";
import {
  LIBRARY_SOURCE_LABEL,
  type LibrarySource,
  isLibrarySource,
} from "@/features/library/model";
import type { PresetCategory } from "@/features/presets/model";
import { useCreateDialogStore } from "@/stores/create-dialog";

const SOURCES = [
  "mine",
  "templates",
  "public",
] as const satisfies readonly LibrarySource[];

/** «Все категории» в фильтре: у категорий пресетов нет такого значения. */
const ALL_CATEGORIES = "all";

/** Экран S1: пресеты — ваши, шаблоны и опубликованные людьми. */
export function LibraryScreen() {
  const catalogs = useLibraryCatalogs();
  const openCreate = useCreateDialogStore((state) => state.openCreate);
  const [source, setSource] = useState<LibrarySource>("templates");
  const [category, setCategory] = useState<PresetCategory | null>(null);
  const [viewingKey, setViewingKey] = useState<string | null>(null);
  const actionsFor = useItemActions();

  const catalog = catalogs[source];
  const items = filterPresets(catalog.presets, category);
  // Карточка остаётся открытой, пока она есть в разделе: например, после публикации.
  const viewing = catalog.presets.find((item) => itemKey(item) === viewingKey);

  return (
    <Tabs
      value={source}
      onValueChange={(next) => {
        if (isLibrarySource(next)) setSource(next);
      }}
      className="h-full overflow-y-auto px-8 pb-8"
    >
      <header className="border-border mb-3.5 flex h-14 shrink-0 items-center gap-3 border-b">
        <h1 className="text-[15px] font-semibold">Библиотека</h1>
        <TabsList variant="pills" aria-label="Разделы библиотеки">
          {SOURCES.map((value) => (
            <TabsTab key={value} value={value} variant="pills">
              {LIBRARY_SOURCE_LABEL[value]}
            </TabsTab>
          ))}
        </TabsList>
        <div className="flex-1" />
        <IconButton
          label="Новый пресет"
          tooltipAlign="end"
          onClick={openCreate}
        >
          <Icon name="plus" size="md" />
        </IconButton>
      </header>
      <div className="mb-[18px] flex flex-wrap items-center gap-2.5">
        <ChipRadioGroup
          label="Категория пресета"
          options={[
            { value: ALL_CATEGORIES, label: "Все категории" },
            ...categoryChips(catalog.presets, category).map((chip) => ({
              value: chip.category,
              label: `${chip.category} · ${chip.count}`,
            })),
          ]}
          value={category ?? ALL_CATEGORIES}
          onValueChange={(next) =>
            setCategory(next === ALL_CATEGORIES ? null : next)
          }
        />
      </div>
      <TabsPanel value={source}>
        {items.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
            {items.map((item) => (
              <li key={itemKey(item)} className="flex">
                <LibraryCard
                  item={item}
                  source={source}
                  actions={actionsFor(item, source)}
                  onOpen={() => setViewingKey(itemKey(item))}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-subtle-foreground py-10 text-center text-ui">
            В этом разделе пока ничего нет
          </p>
        )}
      </TabsPanel>
      <LibrarySheet
        item={viewing ?? null}
        source={source}
        actions={viewing ? actionsFor(viewing, source).sheet : []}
        onClose={() => setViewingKey(null)}
      />
    </Tabs>
  );
}
