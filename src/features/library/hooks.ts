"use client";

import { useSuspenseQueries } from "@tanstack/react-query";
import { Copy, Globe, MoveUpRight } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import type { ComponentType } from "react";

import { NewChatIcon } from "@/components/icons";
import { libraryQueries } from "@/features/library/api";
import { mineCatalog, publicCatalog } from "@/features/library/catalog";
import { createPreset, draftHref } from "@/features/library/create";
import type {
  LibraryCatalog,
  LibraryItem,
  LibrarySource,
} from "@/features/library/model";
import { presetQueries, useAddPreset } from "@/features/presets/api";
import type { Preset } from "@/features/presets/model";
import { routes } from "@/lib/routes";
import { useToastStore } from "@/stores/toast";

/** Все три раздела библиотеки; «Мои» и ваши публикации — из кэша пресетов. */
export function useLibraryCatalogs(): Record<LibrarySource, LibraryCatalog> {
  const [
    { data: presets },
    { data: myGraphs },
    { data: templates },
    { data: published },
  ] = useSuspenseQueries({
    queries: [
      presetQueries.list(),
      libraryQueries.myGraphs(),
      libraryQueries.catalog("templates"),
      libraryQueries.catalog("public"),
    ],
  });
  return {
    mine: mineCatalog(myGraphs, presets),
    templates,
    public: publicCatalog(published, presets),
  };
}

/** Копия пресета в «Мои пресеты» с уведомлением. */
export function useCopyPreset() {
  const addPreset = useAddPreset();
  const showToast = useToastStore((state) => state.showToast);
  return (base: Preset, name: string, message: string) => {
    addPreset(
      createPreset(base, { id: crypto.randomUUID(), name, description: "" })
    );
    showToast(message);
  };
}

type ActionBase = {
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** Отмечено: например, пресет уже опубликован. */
  active?: boolean;
};

/** Действие карточки: переход в редактор или кнопка; без onSelect — пока не работает. */
export type ItemAction = ActionBase &
  (
    | { href: Route<`/graphs/${string}`> }
    | { href?: undefined; onSelect?: () => void }
  );

export type ItemActions = {
  /** Кнопки-иконки на карточке. */
  card: ItemAction[];
  /** Кнопки внизу просмотра, первая — главная. */
  sheet: ItemAction[];
};

/**
 * Что можно сделать с карточкой. Свой агент открывается в редакторе, чужой —
 * копируется черновиком. Свой пресет публикуется, чужой — копируется к вам.
 */
export function useItemActions(onPublish: (presetId: string) => void) {
  const router = useRouter();
  const copyPreset = useCopyPreset();

  return (item: LibraryItem, source: LibrarySource): ItemActions => {
    if (item.kind === "graph") {
      const { graph } = item;
      const action: ItemAction =
        item.author === null
          ? {
              label: "Открыть в редакторе",
              icon: MoveUpRight,
              href: routes.graph(graph.id),
            }
          : {
              label: "Скопировать в мои агенты",
              icon: Copy,
              onSelect: () =>
                router.push(
                  draftHref({
                    base: { source, id: graph.id },
                    name: graph.name,
                    description: "",
                  })
                ),
            };
      return { card: [action], sheet: [action] };
    }

    const { preset } = item;
    const newChat: ItemAction = {
      label: "Новый чат с пресетом",
      icon: NewChatIcon,
    };
    // Ваш пресет в «Общедоступных» показан как публикация: копировать
    // и публиковать его можно только из «Мои».
    if (item.author === null && source !== "mine") {
      return { card: [newChat], sheet: [newChat] };
    }
    if (item.author === null) {
      const publish = (label: string): ItemAction => ({
        label: preset.publication ? "Настройки публикации" : label,
        icon: Globe,
        active: Boolean(preset.publication),
        onSelect: () => onPublish(preset.id),
      });
      const duplicate: ItemAction = {
        label: "Дублировать",
        icon: Copy,
        onSelect: () =>
          copyPreset(
            preset,
            `${preset.name} (копия)`,
            `Создана копия «${preset.name}»`
          ),
      };
      return {
        card: [newChat, publish("Опубликовать в библиотеке")],
        sheet: [publish("Опубликовать"), duplicate],
      };
    }
    const copy: ItemAction = {
      label: "Скопировать в мои пресеты",
      icon: Copy,
      onSelect: () =>
        copyPreset(
          preset,
          preset.name,
          `«${preset.name}» скопирован в мои пресеты`
        ),
    };
    return { card: [newChat, copy], sheet: [copy, newChat] };
  };
}
