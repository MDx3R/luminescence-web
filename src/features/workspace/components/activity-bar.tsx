"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType, SVGProps } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { useChatPanelStore } from "@/features/documents/chat-panel/store";
import { AccountMenu } from "@/features/profile/components/account-menu";
import {
  RailAgentsIcon,
  RailFolderIcon,
  RailLibraryIcon,
  RailSettingsIcon,
  RailSourcesIcon,
} from "@/features/workspace/components/rail-icons";
import { useActiveSidebarSection } from "@/features/workspace/hooks";
import {
  isAgentsPath,
  isHomePath,
  isLibraryPath,
  parseScreen,
  routes,
} from "@/lib/routes";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

type SectionItem = {
  section: SidebarSection;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const PRIMARY_SECTIONS: SectionItem[] = [
  { section: "folders", label: "Папки и чаты", icon: RailFolderIcon },
  { section: "agents", label: "Мои агенты", icon: RailAgentsIcon },
];

const SOURCES_SECTION: SectionItem = {
  section: "sources",
  label: "Источники",
  icon: RailSourcesIcon,
};

const barClassName =
  "flex w-[var(--rail-w)] shrink-0 flex-col items-center gap-1 border-r border-border bg-chrome py-2.5";

/** Пустой тулбар той же ширины, пока адрес страницы неизвестен. */
export function ActivityBarPlaceholder() {
  return <div aria-hidden className={barClassName} />;
}

/** Тонкий тулбар разделов: виден всегда, в том числе в библиотеке. */
export function ActivityBar() {
  const pathname = usePathname();
  const inLibrary = isLibraryPath(pathname);
  const onHome = isHomePath(pathname);

  return (
    <nav aria-label="Основные разделы" className={barClassName}>
      <IconButton
        size="lg"
        label="Главная"
        tooltipSide="right"
        active={onHome}
        aria-current={onHome ? "page" : undefined}
        className="mb-2"
        render={<Link href={routes.home} />}
      >
        <span
          aria-hidden
          className="size-3 rounded-full bg-accent shadow-[0_0_10px_rgb(91_91_214/0.55)]"
        />
      </IconButton>
      {PRIMARY_SECTIONS.map((item) => (
        <SectionButton key={item.section} item={item} />
      ))}
      <IconButton
        size="lg"
        label="Библиотека агентов"
        tooltipSide="right"
        active={inLibrary}
        aria-current={inLibrary ? "page" : undefined}
        render={<Link href={routes.library} />}
      >
        <RailLibraryIcon />
      </IconButton>
      <SectionButton item={SOURCES_SECTION} />
      <div className="flex-1" />
      <IconButton size="lg" label="Настройки" tooltipSide="right">
        <RailSettingsIcon />
      </IconButton>
      <AccountMenu />
    </nav>
  );
}

function SectionButton({ item }: { item: SectionItem }) {
  const router = useRouter();
  const pathname = usePathname();
  const onDocument = parseScreen(pathname)?.screen === "document";
  const leftOpen = useChatPanelStore((state) => state.leftOpen);
  const toggleLeft = useChatPanelStore((state) => state.toggleLeft);
  const activeSection = useActiveSidebarSection();
  const openSection = useWorkspaceStore((state) => state.openSection);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const lastWorkspacePath = useWorkspaceStore(
    (state) => state.lastWorkspacePath
  );
  const onAgents = isAgentsPath(pathname);
  const folderOnDocument = item.section === "folders" && onDocument;
  const active = folderOnDocument
    ? leftOpen
    : item.section === "agents"
      ? onAgents
      : activeSection === item.section;
  const Icon = item.icon;

  // «Мои агенты» — отдельный экран. Остальные разделы только открывают сайдбар.
  // Повторный клик по уже открытому разделу его прячет.
  const handleClick = () => {
    if (folderOnDocument) {
      toggleLeft();
      return;
    }
    if (item.section === "agents") {
      if (onAgents) {
        toggleSidebar();
        return;
      }
      openSection("agents");
      router.push(routes.agents);
      return;
    }
    if (onAgents) {
      openSection(item.section);
      router.push(lastWorkspacePath);
      return;
    }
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
    </IconButton>
  );
}
