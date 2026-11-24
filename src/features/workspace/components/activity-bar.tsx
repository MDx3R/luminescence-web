"use client";

import { Folder, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType, SVGProps } from "react";

import { AgentsIcon, LibraryIcon, SourcesIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { AccountMenu } from "@/features/profile/components/account-menu";
import { useActiveSidebarSection } from "@/features/workspace/hooks";
import { isAgentsPath, isHomePath, isLibraryPath, routes } from "@/lib/routes";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

type SectionItem = {
  section: SidebarSection;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const PRIMARY_SECTIONS: SectionItem[] = [
  { section: "folders", label: "Папки и чаты", icon: Folder },
  { section: "agents", label: "Мои агенты", icon: AgentsIcon },
];

const SOURCES_SECTION: SectionItem = {
  section: "sources",
  label: "Источники",
  icon: SourcesIcon,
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
  const onHome = isHomePath(pathname);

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
        <LibraryIcon />
      </IconButton>
      <SectionButton item={SOURCES_SECTION} />
      <div className="flex-1" />
      <IconButton size="lg" label="Настройки" tooltipSide="right">
        <Settings />
      </IconButton>
      <AccountMenu />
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
  const onAgents = isAgentsPath(pathname);
  const active =
    item.section === "agents" ? onAgents : activeSection === item.section;
  const Icon = item.icon;

  // «Мои агенты» — отдельный экран. Остальные разделы только открывают сайдбар.
  // Повторный клик по уже открытому разделу его прячет.
  const handleClick = () => {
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
