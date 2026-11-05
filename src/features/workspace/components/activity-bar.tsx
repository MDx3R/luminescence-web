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
import { IndicatorDot } from "@/components/ui/indicator-dot";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";
import { graphQueries } from "@/features/graphs/api";
import { useActiveSidebarSection } from "@/features/workspace/hooks";
import {
  isGraphEditorPath,
  isHomePath,
  isLibraryPath,
  routes,
} from "@/lib/routes";
import { DEMO_ACCOUNT } from "@/mocks/account";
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
  const onHome = isHomePath(pathname);
  const hasWaitingRuns = useHasWaitingRuns();

  return (
    <nav aria-label="Основные разделы" className={barClassName}>
      <IconButton
        size="lg"
        label="Главная"
        tooltipSide="right"
        active={onHome}
        aria-pressed={onHome}
        aria-current={onHome ? "page" : undefined}
        className="mt-1 mb-2"
        render={<Link href={routes.home} />}
      >
        <span
          aria-hidden
          className="size-3 rounded-full bg-accent shadow-[0_0_10px_rgb(91_91_214/0.55)]"
        />
      </IconButton>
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
      <AccountMenu />
    </nav>
  );
}

/** Кто вошёл. Пунктов без экрана — профиля, тарифа, выхода — здесь нет. */
function AccountMenu() {
  const { name, initial, email, plan } = DEMO_ACCOUNT;

  return (
    <Menu>
      <IconButton
        size="lg"
        label="Аккаунт"
        tooltipSide="right"
        aria-haspopup="menu"
        render={<MenuTrigger />}
      >
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-active text-caption font-semibold text-muted-foreground">
          {initial}
        </span>
      </IconButton>
      <MenuContent
        aria-label="Аккаунт"
        side="right"
        align="end"
        className="w-[248px]"
      >
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[13px] font-semibold text-accent">
            {initial}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-body font-medium">{name}</span>
            <span className="truncate text-label text-subtle-foreground">
              {email}
            </span>
          </span>
          <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-separator px-[7px] text-micro font-medium text-muted-foreground">
            {plan}
          </span>
        </div>
      </MenuContent>
    </Menu>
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
    // С главной адрес не меняется: раздел только открывает сайдбар.
    // Из библиотеки возврат на последний рабочий экран.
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
      {item.badge && <IndicatorDot ring="chrome" />}
    </IconButton>
  );
}

/** Есть запуск графа, который ждёт решения человека. */
function useHasWaitingRuns(): boolean {
  const { data } = useQuery(graphQueries.list());
  return data?.some((graph) => graph.runs.waiting > 0) ?? false;
}
