"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Rail, railVariants } from "@/components/ui/rail";
import {
  FOLDER_AGENTS_AGENT_ID,
  FOLDER_AGENTS_FOLDER_ID,
} from "@/features/agents/model";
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
import { useAgentUiStore } from "@/stores/agent-ui";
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
export function ActivityBar({ hasUnread = false }: { hasUnread?: boolean } = {}) {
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
        <SectionButton
          key={item.section}
          item={item}
          unread={item.section === "folders" && hasUnread}
        />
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

function SectionButton({
  item,
  unread = false,
}: {
  item: SectionItem;
  unread?: boolean;
}) {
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
  const agentPlace = useAgentUiStore((state) => state.place);
  const showMine = useAgentUiStore((state) => state.showMine);
  const showFolder = useAgentUiStore((state) => state.showFolder);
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
        ? onAgents && agentPlace !== "folder"
        : onAgents && item.section === "folders" && agentPlace === "folder"
          ? true
          : activeSection === item.section;
  // Открытая панель на артборде — folder-open.svg, закрытая — folder.svg.
  const sectionIcon: IconName =
    item.icon === "folder" && active ? "folder-open" : item.icon;

  // «Мои агенты» — экран /agents. Повторный клик по открытому разделу его прячет.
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
      if (onAgents && agentPlace === "folder") {
        showMine();
        openSection("agents");
        return;
      }
      if (onAgents) {
        toggleSidebar();
        return;
      }
      showMine();
      openSection("agents");
      router.push(routes.agents);
      return;
    }
    if (onAgents && item.section === "folders") {
      showFolder(FOLDER_AGENTS_FOLDER_ID, FOLDER_AGENTS_AGENT_ID);
      openSection("folders");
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
      {unread ? (
        <span
          aria-hidden="true"
          className="absolute top-[var(--space-1)] right-[var(--space-1)] size-[7px] rounded-full bg-wait shadow-[0_0_0_2px_var(--rail)]"
        />
      ) : null}
    </IconButton>
  );
}
