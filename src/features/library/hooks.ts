"use client";

import { useSuspenseQueries } from "@tanstack/react-query";
import { Copy, Globe, MoveUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ComponentType } from "react";

import { NewChatIcon } from "@/components/icons";
import { draftChatHref } from "@/features/chats/draft";
import { graphQueries } from "@/features/graphs/api";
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
import { type ScreenHref, routes } from "@/lib/routes";
import { usePresetPanelsStore } from "@/stores/presets";
import { useToastStore } from "@/stores/toast";

/**
 * Все три раздела библиотеки. «Мои» и ваши публикации — из кэша пресетов
 * и «Моих агентов»: удалённый в сайдбаре агент пропадает и здесь.
 */
export function useLibraryCatalogs(): Record<LibrarySource, LibraryCatalog> {
  const [
    { data: presets },
    { data: summaries },
    { data: myGraphs },
    { data: templates },
    { data: published },
  ] = useSuspenseQueries({
    queries: [
      presetQueries.list(),
      graphQueries.list(),
      libraryQueries.myGraphs(),
      libraryQueries.catalog("templates"),
      libraryQueries.catalog("public"),
    ],
  });
  const graphs = myGraphs.filter((graph) =>
    summaries.some((summary) => summary.id === graph.id)
  );
  return {
    mine: mineCatalog(graphs, presets),
    templates,
    public: publicCatalog(published, presets),
  };
}

/** Копия пресета в «Мои пресеты»: открывается в редакторе справа. */
export function useCopyPreset() {
  const addPreset = useAddPreset();
  const openPreset = usePresetPanelsStore((state) => state.openPreset);
  const showToast = useToastStore((state) => state.showToast);
  return (base: Preset, name: string, message: string) => {
    const id = crypto.randomUUID();
    addPreset(createPreset(base, { id, name, description: "" }));
    openPreset(id);
    showToast(message);
  };
}

type ActionBase = {
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** Отмечено: например, пресет уже опубликован. */
  active?: boolean;
};

/** Действие карточки: переход на экран или кнопка. */
export type ItemAction = ActionBase &
  ({ href: ScreenHref } | { href?: undefined; onSelect: () => void });

export type ItemActions = {
  /** Кнопки-иконки на карточке. */
  card: ItemAction[];
  /** Кнопки внизу просмотра, первая — главная. */
  sheet: ItemAction[];
  /** Пункты меню по правой кнопке после «Просмотреть». */
  menu: ItemAction[];
};

/**
 * Что можно сделать с карточкой. Свой агент или пресет открывается
 * в редакторе, чужой — копируется к вам. Свой пресет ещё и публикуется.
 */
export function useItemActions() {
  const router = useRouter();
  const copyPreset = useCopyPreset();
  const openPreset = usePresetPanelsStore((state) => state.openPreset);
  const openPublish = usePresetPanelsStore((state) => state.openPublish);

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
      return { card: [action], sheet: [action], menu: [action] };
    }

    const { preset } = item;
    const newChat: ItemAction = {
      label: "Новый чат с пресетом",
      icon: NewChatIcon,
      href: draftChatHref(preset.id),
    };
    if (item.author !== null) {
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
      return {
        card: [newChat, copy],
        sheet: [copy, newChat],
        menu: [newChat, copy],
      };
    }
    const openEditor: ItemAction = {
      label: "Открыть в редакторе",
      icon: MoveUpRight,
      onSelect: () => openPreset(preset.id),
    };
    // Ваш пресет в «Общедоступных» показан как публикация: публикуют
    // и дублируют его из «Мои».
    if (source !== "mine") {
      return {
        card: [newChat, openEditor],
        sheet: [openEditor, newChat],
        menu: [newChat, openEditor],
      };
    }
    const publish = (label: string): ItemAction => ({
      label: preset.publication ? "Настройки публикации" : label,
      icon: Globe,
      active: Boolean(preset.publication),
      onSelect: () => openPublish(preset.id),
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
      card: [newChat, publish("Опубликовать в библиотеке"), openEditor],
      sheet: [openEditor, publish("Опубликовать"), duplicate],
      menu: [newChat, openEditor, publish("Опубликовать…")],
    };
  };
}
