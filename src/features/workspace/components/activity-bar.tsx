"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Rail, railVariants } from "@/components/ui/rail";
import { useChatPanelStore } from "@/features/documents/chat-panel/store";
import { AccountMenu } from "@/features/profile/components/account-menu";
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
  icon: IconName;
};

const PRIMARY_SECTIONS: SectionItem[] = [
  { section: "folders", label: "Папки и чаты", icon: "folder" },
  { section: "agents", label: "Мои агенты", icon: "agents" },
];

const SOURCES_SECTION: SectionItem = {
  section: "sources",
  label: "Источники",
  icon: "sources",
};

const barClassName = railVariants({ variant: "bar" });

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
    <Rail aria-label="Основные разделы">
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
          className="size-[var(--icon-sm)] rounded-full bg-accent shadow-logo"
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
        <Icon name="layout-grid" size="lg" />
      </IconButton>
      <SectionButton item={SOURCES_SECTION} />
      <div className="flex-1" />
      <IconButton size="lg" label="Настройки" tooltipSide="right">
        <Icon name="settings" size="lg" />
      </IconButton>
      <AccountMenu />
    </Rail>
  );
}

function SectionButton({ item }: { item: SectionItem }) {
  const router = useRouter();
  const pathname = usePathname();
  const onDocument = parseScreen(pathname)?.screen === "document";
  const leftOpen = useChatPanelStore((state) => state.leftOpen);
  const column = useChatPanelStore((state) => state.column);
  const toggleLeft = useChatPanelStore((state) => state.toggleLeft);
  const toggleSources = useChatPanelStore((state) => state.toggleSources);
  const activeSection = useActiveSidebarSection();
  const openSection = useWorkspaceStore((state) => state.openSection);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const lastWorkspacePath = useWorkspaceStore(
    (state) => state.lastWorkspacePath
  );
  const onAgents = isAgentsPath(pathname);
  const folderOnDocument = item.section === "folders" && onDocument;
  const sourcesOnDocument =
    onDocument &&
    item.section === "sources" &&
    leftOpen &&
    column === "sources";
  const active = folderOnDocument
    ? leftOpen && column === "folder"
    : sourcesOnDocument
      ? true
      : item.section === "agents"
        ? onAgents
        : activeSection === item.section;
  // Открытая панель на артборде — folder-open.svg, закрытая — folder.svg.
  const sectionIcon: IconName =
    item.icon === "folder" && active ? "folder-open" : item.icon;

  // «Мои агенты» — отдельный экран. Остальные разделы только открывают сайдбар.
  // Повторный клик по уже открытому разделу его прячет.
  const handleClick = () => {
    if (item.section === "sources" && onDocument) {
      toggleSources();
      return;
    }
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
      <Icon name={sectionIcon} size="lg" />
    </IconButton>
  );
}
