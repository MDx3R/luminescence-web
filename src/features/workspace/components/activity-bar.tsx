"use client";

import { useQuery } from "@tanstack/react-query";
import { Folder, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType, SVGProps } from "react";

import {
  GraphIcon,
  LibraryIcon,
  PaletteIcon,
  PresetIcon,
  SourcesIcon,
} from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { graphQueries } from "@/features/graphs/api";
import { useActiveSidebarSection } from "@/features/workspace/hooks";
import { isGraphEditorPath, isLibraryPath, routes } from "@/lib/routes";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

type SectionItem = {
  section: SidebarSection;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Янтарная точка: в разделе что-то ждёт человека. */
  badge?: boolean;
};

const PRIMARY_SECTIONS: SectionItem[] = [
  { section: "folders", label: "Папки и чаты", icon: Folder },
  { section: "graphs", label: "Мои агенты", icon: GraphIcon },
  { section: "presets", label: "Пресеты ассистентов", icon: PresetIcon },
];

const SOURCES_SECTION: SectionItem = {
  section: "sources",
  label: "Источники",
  icon: SourcesIcon,
};

const PALETTE_SECTION: SectionItem = {
  section: "palette",
  label: "Компоненты графа",
  icon: PaletteIcon,
};

const barClassName =
  "flex w-12 shrink-0 flex-col items-center gap-1 border-r border-border bg-chrome py-2.5";

/** Пустой тулбар той же ширины, пока адрес страницы неизвестен. */
export function ActivityBarPlaceholder() {
  return <div aria-hidden className={barClassName} />;
}

/** Тонкий тулбар разделов: виден всегда, в том числе в библиотеке. */
export function ActivityBar() {
  const pathname = usePathname();
  const inLibrary = isLibraryPath(pathname);
  const inEditor = isGraphEditorPath(pathname);
  const hasWaitingRuns = useHasWaitingRuns();

  return (
    <nav aria-label="Основные разделы" className={barClassName}>
      <Link
        href="/"
        aria-label="Luminescence"
        className="mt-1 mb-3 size-3 rounded-full bg-accent shadow-[0_0_10px_rgb(91_91_214/0.55)]"
      />
      {PRIMARY_SECTIONS.map((item) => (
        <SectionButton
          key={item.section}
          item={
            item.section === "graphs"
              ? { ...item, badge: hasWaitingRuns }
              : item
          }
        />
      ))}
      <IconButton
        size="lg"
        label="Библиотека агентов и пресетов"
        tooltipSide="right"
        active={inLibrary}
        aria-current={inLibrary ? "page" : undefined}
        render={<Link href={routes.library} />}
      >
        <LibraryIcon />
      </IconButton>
      <SectionButton item={SOURCES_SECTION} />
      {inEditor && (
        <>
          <span aria-hidden className="my-1.5 h-px w-[22px] bg-input" />
          <SectionButton item={PALETTE_SECTION} />
        </>
      )}
      <div className="flex-1" />
      <IconButton size="lg" label="Настройки" tooltipSide="right">
        <Settings />
      </IconButton>
      <IconButton size="lg" label="Профиль" tooltipSide="right">
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-active text-caption font-semibold text-muted-foreground">
          Д
        </span>
      </IconButton>
    </nav>
  );
}

function SectionButton({ item }: { item: SectionItem }) {
  const router = useRouter();
  const pathname = usePathname();
  const activeSection = useActiveSidebarSection();
  const openSection = useWorkspaceStore((state) => state.openSection);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const lastWorkspacePath = useWorkspaceStore(
    (state) => state.lastWorkspacePath
  );
  const active = activeSection === item.section;
  const Icon = item.icon;

  // Повторный клик по открытому разделу прячет сайдбар. Из библиотеки раздел
  // открывается рядом с последним экраном, на котором был пользователь.
  const handleClick = () => {
    if (active) {
      toggleSidebar();
      return;
    }
    openSection(item.section);
    if (isLibraryPath(pathname)) router.push(lastWorkspacePath);
  };

  return (
    <IconButton
      size="lg"
      label={item.label}
      tooltipSide="right"
      active={active}
      aria-pressed={active}
      onClick={handleClick}
    >
      <Icon />
      {item.badge && (
        <span
          aria-hidden
          className="absolute top-[3px] right-[3px] size-2 rounded-full border-2 border-chrome bg-warning"
        />
      )}
    </IconButton>
  );
}

/** Есть запуск графа, который ждёт решения человека. */
function useHasWaitingRuns(): boolean {
  const { data } = useQuery(graphQueries.list());
  return data?.some((graph) => graph.waitingRuns > 0) ?? false;
}
