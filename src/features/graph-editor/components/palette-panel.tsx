"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useDeferredValue, useState } from "react";

import {
  SidebarEmpty,
  SidebarGroupLabel,
  SidebarPanel,
} from "@/components/sidebar/sidebar-panel";
import { SearchField } from "@/components/ui/search-field";
import { componentCatalogQuery } from "@/features/graph-editor/api";
import {
  buildPaletteSections,
  filterPaletteSections,
} from "@/features/graph-editor/model/palette";
import { presetQueries } from "@/features/presets/api";
import { cn } from "@/lib/utils";

/** Палитра компонентов графа. Вход и Выход сюда не входят: они есть всегда. */
export function PalettePanel() {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const { data: catalog } = useSuspenseQuery(componentCatalogQuery());
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const sections = filterPaletteSections(
    buildPaletteSections(
      presets.map((preset) => preset.name),
      catalog
    ),
    deferredQuery
  );

  return (
    <SidebarPanel>
      <SearchField
        label="Поиск компонента"
        placeholder="Поиск компонента"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="mx-1"
      />
      {sections.length === 0 && <SidebarEmpty />}
      {sections.map((section) => (
        <section key={section.id} className="flex flex-col gap-px">
          <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
          {section.items.map((item) => (
            <div
              key={item}
              className="flex cursor-grab items-center gap-2 rounded-md px-2.5 py-[5px] text-ui hover:bg-hover"
            >
              <span
                aria-hidden
                className={cn("size-1.5 rounded-full", section.markerClassName)}
              />
              {item}
            </div>
          ))}
        </section>
      ))}
    </SidebarPanel>
  );
}
