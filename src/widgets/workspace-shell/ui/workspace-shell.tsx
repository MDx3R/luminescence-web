"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import {
  accountQueries,
  AvatarFace,
  PROFILE_ACCOUNT,
} from "@/entities/account";
import {
  CommandPaletteDialog,
  useCommandPaletteStore,
} from "@/features/command-palette";
import { isHomePath, routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/shared/ui/menu";
import { Rail, RailDot } from "@/shared/ui/rail";
import { Toaster } from "@/shared/ui/toast";
import {
  type RailSection,
  useWorkspaceShellStore,
} from "@/widgets/workspace-shell/model/store";

export interface WorkspaceShellProps {
  /** Слот левого сайдбара (паттерн композиции без cross-импорта виджетов). */
  sidebar?: ReactNode;
  /** Индикатор ожидающего внимания события на иконке папок в рельсе. */
  hasFolderAttention?: boolean;
  /** Содержимое основной рабочей области. */
  children: ReactNode;
  className?: string;
}

/** Оболочка рабочего пространства: левая рельса, сворачиваемый сайдбар, Ctrl + K палитра и тостер. */
export function WorkspaceShell({
  sidebar,
  hasFolderAttention = false,
  children,
  className,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const sidebarOpen = useWorkspaceShellStore((state) => state.sidebarOpen);
  const activeRailSection = useWorkspaceShellStore(
    (state) => state.activeRailSection
  );
  const toggleSidebar = useWorkspaceShellStore((state) => state.toggleSidebar);
  const setActiveFolderId = useWorkspaceShellStore(
    (state) => state.setActiveFolderId
  );
  const setActiveRailSection = useWorkspaceShellStore(
    (state) => state.setActiveRailSection
  );
  const openPalette = useCommandPaletteStore((state) => state.openPalette);

  const { data: account } = useQuery(accountQueries.profile());
  const currentAccount = account ?? PROFILE_ACCOUNT;

  const handleSelectSection = (section: RailSection) => {
    if (activeRailSection === section && sidebarOpen) {
      toggleSidebar();
      return;
    }
    setActiveRailSection(section);
    if (section === "agents") {
      router.push(routes.agents);
    }
  };

  return (
    <div
      className={cn(
        "flex h-dvh w-full overflow-hidden bg-bg text-ink",
        className
      )}
    >
      <Rail aria-label="Навигация по разделам">
        <IconButton
          size="lg"
          active={isHomePath(pathname)}
          label="Главная"
          tooltipSide="right"
          render={<Link href={routes.home} />}
        >
          <Icon name="logo-dot" size="lg" />
        </IconButton>

        <IconButton
          size="lg"
          active={activeRailSection === "folders" && sidebarOpen}
          label="Папки"
          tooltipSide="right"
          onClick={() => handleSelectSection("folders")}
        >
          <Icon name="folder" size="lg" />
          {hasFolderAttention ? <RailDot /> : null}
        </IconButton>

        <IconButton
          size="lg"
          active={activeRailSection === "sources" && sidebarOpen}
          label="Источники"
          tooltipSide="right"
          onClick={() => handleSelectSection("sources")}
        >
          <Icon name="sources" size="lg" />
        </IconButton>

        <IconButton
          size="lg"
          active={activeRailSection === "agents" && sidebarOpen}
          label="Мои агенты"
          tooltipSide="right"
          onClick={() => handleSelectSection("agents")}
        >
          <Icon name="agents" size="lg" />
        </IconButton>

        <div className="mt-auto flex flex-col items-center gap-[var(--space-1)]">
          <IconButton
            size="lg"
            label="Поиск и команды"
            tooltip="Поиск и команды · Ctrl + K"
            tooltipSide="right"
            onClick={() => openPalette(null)}
          >
            <Icon name="search" size="lg" />
          </IconButton>

          <IconButton
            size="lg"
            label={sidebarOpen ? "Свернуть панель" : "Развернуть панель"}
            tooltipSide="right"
            onClick={toggleSidebar}
          >
            <Icon name="panel-left" size="lg" />
          </IconButton>

          <Menu>
            <MenuTrigger
              aria-label="Меню аккаунта"
              className="inline-flex size-[var(--control-lg)] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
            >
              <AvatarFace
                avatar={currentAccount.avatar}
                name={currentAccount.name}
                size="toolbar"
              />
            </MenuTrigger>
            <MenuContent
              side="right"
              align="end"
              className="w-[var(--sidebar-w)]"
            >
              <div className="mb-[var(--space-1)] flex items-center gap-[var(--space-2-5)] border-b border-line px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-2-5)]">
                <AvatarFace
                  avatar={currentAccount.avatar}
                  name={currentAccount.name}
                  size="menu"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-ui-row font-medium text-ink">
                    {currentAccount.name}
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {currentAccount.email}
                  </span>
                </span>
              </div>
              <MenuLinkItem render={<Link href={routes.profile} />}>
                <Icon name="circle-user" size="md" aria-hidden />
                Профиль и подписка
              </MenuLinkItem>
              <MenuLinkItem render={<Link href={routes.agents} />}>
                <Icon name="agents" size="md" aria-hidden />
                Мои агенты
              </MenuLinkItem>
              <MenuLinkItem render={<Link href={routes.library} />}>
                <Icon name="layout-grid" size="md" aria-hidden />
                Библиотека агентов
              </MenuLinkItem>
              <MenuSeparator />
              <MenuLinkItem render={<Link href={routes.home} />}>
                <Icon name="compass" size="md" aria-hidden />
                На главную
              </MenuLinkItem>
            </MenuContent>
          </Menu>
        </div>
      </Rail>

      {sidebarOpen && sidebar ? sidebar : null}

      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface">
        {children}
      </main>

      <CommandPaletteDialog
        onSelectFolder={(folderId) => {
          setActiveFolderId(folderId);
          setActiveRailSection("folders");
        }}
      />

      <Toaster />
    </div>
  );
}
