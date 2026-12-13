"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { accountQueries, PROFILE_ACCOUNT } from "@/entities/account";
import { CommandPaletteDialog } from "@/features/command-palette";
import { isHomePath, isLibraryPath, routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/shared/ui/menu";
import { Rail, RailDot } from "@/shared/ui/rail";
import { Tile } from "@/shared/ui/tile";
import { Toaster } from "@/shared/ui/toast";
import { useWorkspaceSidebarState } from "@/widgets/workspace-shell/lib/use-workspace-sidebar-state";
import { useWorkspaceShellStore } from "@/widgets/workspace-shell/model/store";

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
  const router = useRouter();
  const {
    pathname,
    sidebarOpen,
    railSection: activeRailSection,
    toggleSidebar,
  } = useWorkspaceSidebarState();
  const setActiveFolderId = useWorkspaceShellStore(
    (state) => state.setActiveFolderId
  );
  const setActiveRailSection = useWorkspaceShellStore(
    (state) => state.setActiveRailSection
  );
  const showToast = useToastStore((state) => state.showToast);

  const { data: account } = useQuery(accountQueries.profile());
  const currentAccount = account ?? PROFILE_ACCOUNT;
  const accountInitial =
    currentAccount.name.trim().slice(0, 1).toUpperCase() || "Д";
  const planLabel = currentAccount.plan === "free" ? "Free" : "Pro";

  const isFolderSidebarActive = activeRailSection === "folders" && sidebarOpen;
  const isAgentsSectionActive =
    (pathname === routes.agents || pathname.startsWith(`${routes.agents}/`)) &&
    activeRailSection === "agents";
  const isSourcesSectionActive =
    pathname.startsWith("/sources/") ||
    (activeRailSection === "sources" && sidebarOpen);
  const isProfileActive = pathname === routes.profile;

  const handleFoldersClick = () => {
    if (activeRailSection === "folders" && sidebarOpen) {
      toggleSidebar();
      return;
    }
    setActiveRailSection("folders", pathname);
  };

  const handleAgentsClick = () => {
    setActiveRailSection("agents");
    router.push(routes.agents);
  };

  const handleSourcesClick = () => {
    const targetPath = routes.source("s1");
    setActiveRailSection("sources");
    if (!pathname.startsWith("/sources/")) {
      router.push(targetPath);
    }
  };

  return (
    <div
      className={cn(
        "flex h-dvh w-full overflow-hidden bg-bg text-ink",
        className
      )}
    >
      <Rail aria-label="Основные разделы">
        <IconButton
          size="toolbar"
          active={isHomePath(pathname)}
          aria-current={isHomePath(pathname) ? "page" : undefined}
          label="Главная"
          tooltipSide="right"
          render={<Link href={routes.home} />}
        >
          <span
            aria-hidden="true"
            className="size-[var(--icon-sm)] rounded-pill bg-accent shadow-[var(--shadow-logo)]"
          />
        </IconButton>

        <IconButton
          size="toolbar"
          active={isFolderSidebarActive}
          aria-pressed={isFolderSidebarActive}
          label="Папки и чаты"
          tooltipSide="right"
          onClick={handleFoldersClick}
        >
          <Icon
            name={isFolderSidebarActive ? "folder-open" : "folder"}
            size="lg"
          />
          {hasFolderAttention ? <RailDot /> : null}
        </IconButton>

        <IconButton
          size="toolbar"
          active={isAgentsSectionActive}
          aria-pressed={isAgentsSectionActive}
          label="Мои агенты"
          tooltipSide="right"
          onClick={handleAgentsClick}
        >
          <Icon name="agents" size="lg" />
        </IconButton>

        <IconButton
          size="toolbar"
          active={isLibraryPath(pathname)}
          aria-current={isLibraryPath(pathname) ? "page" : undefined}
          label="Библиотека агентов"
          tooltipSide="right"
          render={<Link href={routes.library} />}
        >
          <Icon name="library" size="lg" />
        </IconButton>

        <IconButton
          size="toolbar"
          active={isSourcesSectionActive}
          aria-pressed={isSourcesSectionActive}
          label="Источники"
          tooltipSide="right"
          onClick={handleSourcesClick}
        >
          <Icon name="sources" size="lg" />
        </IconButton>

        <div className="mt-auto flex flex-col items-center gap-[var(--space-1)]">
          <IconButton
            size="toolbar"
            active={isProfileActive}
            aria-current={isProfileActive ? "page" : undefined}
            label="Настройки"
            tooltipSide="right"
            render={<Link href={routes.profile} />}
          >
            <Icon name="settings" size="lg" />
          </IconButton>

          <Menu>
            <MenuTrigger
              aria-label="Аккаунт"
              className="inline-flex size-[var(--control-lg)] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
            >
              <Tile
                size="sm"
                color="var(--muted)"
                tint="var(--selected)"
                className="rounded-pill"
                aria-hidden="true"
              >
                {accountInitial}
              </Tile>
            </MenuTrigger>
            <MenuContent
              side="right"
              align="end"
              className="w-[var(--popover-w)]"
            >
              <div className="mb-[var(--space-1)] flex items-center gap-[var(--space-2-5)] border-b border-line px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-2-5)]">
                <Tile
                  size="sm"
                  color="var(--muted)"
                  tint="var(--selected)"
                  className="rounded-pill"
                  aria-hidden="true"
                >
                  {accountInitial}
                </Tile>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-[var(--space-1-5)]">
                    <span className="truncate text-ui-row font-medium text-ink">
                      {currentAccount.name}
                    </span>
                    <Chip variant="plan" paid={currentAccount.plan !== "free"}>
                      {planLabel}
                    </Chip>
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {currentAccount.email}
                  </span>
                </span>
              </div>
              <MenuLinkItem render={<Link href={routes.profile} />}>
                <Icon name="circle-user" size="md" aria-hidden />
                Профиль
              </MenuLinkItem>
              <MenuLinkItem
                render={
                  <Link
                    href={{
                      pathname: routes.profile,
                      query: { plans: "1" },
                    }}
                  />
                }
              >
                <Icon name="sparkles" size="md" aria-hidden />
                Улучшить тариф
              </MenuLinkItem>
              <MenuSeparator />
              <MenuItem onClick={() => showToast("Вы вышли из аккаунта")}>
                <Icon name="log-out" size="md" aria-hidden />
                Выйти
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>
      </Rail>

      {sidebarOpen && sidebar ? sidebar : null}

      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-bg">
        {children}
      </main>

      <CommandPaletteDialog
        onSelectFolder={(folderId) => {
          setActiveFolderId(folderId, pathname);
          setActiveRailSection("folders", pathname);
        }}
      />

      <Toaster />
    </div>
  );
}
