"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { ChipRadioGroup } from "@/components/ui/chip-radio-group";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import {
  categoryChips,
  countCatalog,
  filterCatalog,
  itemKey,
} from "@/features/library/catalog";
import { LibraryCard } from "@/features/library/components/library-card";
import { LibrarySheet } from "@/features/library/components/library-sheet";
import { PublishDialog } from "@/features/library/components/publish-dialog";
import { useItemActions, useLibraryCatalogs } from "@/features/library/hooks";
import type { LibrarySource, LibraryType } from "@/features/library/model";
import type { PresetCategory } from "@/features/presets/model";
import { useCreateDialogStore } from "@/stores/create-dialog";

const SOURCE_TABS = [
  { value: "mine", label: "Мои" },
  { value: "templates", label: "Шаблоны" },
  { value: "public", label: "Общедоступные" },
] as const satisfies readonly { value: LibrarySource; label: string }[];

const TYPE_LABELS: Record<LibraryType, string> = {
  all: "Все",
  graphs: "Агенты",
  presets: "Пресеты",
};

const NEW_ITEM_LABEL: Record<LibraryType, string> = {
  all: "Создать агента или пресет",
  graphs: "Новый агент",
  presets: "Новый пресет",
};

/** «Все категории» в фильтре: у категорий пресетов нет такого значения. */
const ALL_CATEGORIES = "all";

function isLibrarySource(value: unknown): value is LibrarySource {
  return SOURCE_TABS.some((tab) => tab.value === value);
}

/** Экран S1: агенты и пресеты — ваши, шаблоны и опубликованные людьми. */
export function LibraryScreen() {
  const catalogs = useLibraryCatalogs();
  const openCreate = useCreateDialogStore((state) => state.openCreate);
  const [source, setSource] = useState<LibrarySource>("templates");
  const [type, setType] = useState<LibraryType>("all");
  const [category, setCategory] = useState<PresetCategory | null>(null);
  const [viewingKey, setViewingKey] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const actionsFor = useItemActions((presetId) => {
    setViewingKey(null);
    setPublishingId(presetId);
  });

  const catalog = catalogs[source];
  const items = filterCatalog(catalog, type, category);
  const counts = countCatalog(catalog);
  // Карточка остаётся открытой, пока она есть в разделе: например, после публикации.
  const viewing = [...catalog.graphs, ...catalog.presets].find(
    (item) => itemKey(item) === viewingKey
  );
  const publishing = catalogs.mine.presets.find(
    (item) => item.preset.id === publishingId
  )?.preset;

  return (
    <Tabs
      value={source}
      onValueChange={(next) => {
        if (isLibrarySource(next)) setSource(next);
      }}
      className="h-full overflow-y-auto px-8 pb-8"
    >
      <header className="mb-3.5 flex h-14 shrink-0 items-center gap-3 border-b border-border">
        <h1 className="text-[15px] font-semibold">Библиотека</h1>
        <TabsList variant="pills" aria-label="Разделы библиотеки">
          {SOURCE_TABS.map((tab) => (
            <TabsTab key={tab.value} value={tab.value} variant="pills">
              {tab.label}
            </TabsTab>
          ))}
        </TabsList>
        <div className="flex-1" />
        <IconButton
          label={NEW_ITEM_LABEL[type]}
          tooltipAlign="end"
          onClick={() =>
            openCreate(type === "presets" ? "preset" : "graph", type === "all")
          }
        >
          <Plus />
        </IconButton>
      </header>
      <div className="mb-[18px] flex flex-wrap items-center gap-2.5">
        <SegmentedControl
          label="Тип"
          options={(["all", "graphs", "presets"] as const).map((value) => ({
            value,
            label: TYPE_LABELS[value],
            count: counts[value],
          }))}
          value={type}
          onValueChange={setType}
          size="md"
          className="inline-flex rounded-lg"
        />
        {type === "presets" && (
          <>
            <span aria-hidden className="h-[18px] w-px bg-border-strong" />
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
          </>
        )}
      </div>
      <TabsPanel value={source}>
        {items.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
            {items.map((item) => (
              <li key={itemKey(item)} className="flex">
                <LibraryCard
                  item={item}
                  source={source}
                  actions={actionsFor(item, source).card}
                  onOpen={() => setViewingKey(itemKey(item))}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-10 text-center text-ui text-subtle-foreground">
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
      <PublishDialog
        preset={publishing ?? null}
        onClose={() => setPublishingId(null)}
      />
    </Tabs>
  );
}
