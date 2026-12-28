"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import {
  accountQueries,
  DEMO_ACCOUNT,
  PROFILE_ACCOUNT,
  useLogoutMutation,
} from "@/entities/account";
import { CommandPaletteDialog } from "@/features/command-palette";
import { isFolderPath, isHomePath, routes } from "@/shared/config/routes";
import { useIsMobile } from "@/shared/lib/use-is-mobile";
import { cn } from "@/shared/lib/utils";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/shared/ui/menu";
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
  const isMobile = useIsMobile();
  const {
    pathname,
    sidebarOpen,
    railSection: activeRailSection,
    toggleSidebar,
  } = useWorkspaceSidebarState();
  const sidebarOverridePath = useWorkspaceShellStore(
    (state) => state.sidebarOverridePath
  );
  const setSidebarOpen = useWorkspaceShellStore(
    (state) => state.setSidebarOpen
  );
  const setActiveFolderId = useWorkspaceShellStore(
    (state) => state.setActiveFolderId
  );
  const setActiveRailSection = useWorkspaceShellStore(
    (state) => state.setActiveRailSection
  );
  const logoutMutation = useLogoutMutation();

  const { data: account } = useQuery(accountQueries.profile());
  const currentAccount = account ?? PROFILE_ACCOUNT;
  const accountInitial =
    currentAccount.name.trim().slice(0, 1).toUpperCase() || "Д";

  const isFolderSidebarActive =
    (activeRailSection === "folders" && sidebarOpen) || isFolderPath(pathname);
  const isAgentsSectionActive =
    (pathname === routes.agents || pathname.startsWith(`${routes.agents}/`)) &&
    activeRailSection === "agents";
  const isSourcesSectionActive =
    pathname.startsWith("/sources/") ||
    (activeRailSection === "sources" && sidebarOpen);

  useEffect(() => {
    if (isMobile && sidebarOpen && sidebarOverridePath !== pathname) {
      setSidebarOpen(false, pathname);
    }
  }, [isMobile, pathname, setSidebarOpen, sidebarOpen, sidebarOverridePath]);

  const handleFoldersClick = () => {
    if (activeRailSection === "folders" && sidebarOpen) {
      toggleSidebar();
      return;
    }
    setActiveRailSection("folders", pathname);
  };

  const handleAgentsClick = () => {
    const onAgentsRoute =
      pathname === routes.agents || pathname.startsWith(`${routes.agents}/`);
    if (isMobile && onAgentsRoute) {
      if (activeRailSection === "agents" && sidebarOpen) {
        toggleSidebar();
      } else {
        setActiveRailSection("agents", pathname);
      }
      return;
    }
    setActiveRailSection("agents");
    router.push(routes.agents);
  };

  const handleSourcesClick = () => {
    const targetPath = routes.source("s1");
    if (isMobile && pathname.startsWith("/sources/")) {
      if (activeRailSection === "sources" && sidebarOpen) {
        toggleSidebar();
      } else {
        setActiveRailSection("sources", pathname);
      }
      return;
    }
    setActiveRailSection("sources");
    if (!pathname.startsWith("/sources/")) {
      router.push(targetPath);
    }
  };

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push(routes.auth);
      },
    });
  };

  useEffect(() => {
    router.prefetch(routes.chat("__placeholder__"));
    router.prefetch(routes.folder("__placeholder__"));
    router.prefetch(routes.document("__placeholder__"));
    router.prefetch(routes.source("__placeholder__"));
    router.prefetch(routes.agents);
  }, [router]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "\\") {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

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
          active={isSourcesSectionActive}
          aria-pressed={isSourcesSectionActive}
          label="Источники"
          tooltipSide="right"
          onClick={handleSourcesClick}
        >
          <Icon name="sources" size="lg" />
        </IconButton>

        <div className="mt-auto flex flex-col items-center gap-[var(--space-1)] max-md:mt-0 max-md:flex-row">
          <Menu>
            <MenuTrigger
              aria-label="Аккаунт"
              className="inline-flex size-[var(--control-lg)] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
            >
              <Tile
                size="sm"
                color="var(--muted)"
                tint="var(--selected)"
                className="size-[var(--control-sm)] rounded-pill text-[length:var(--text-xs)]"
                aria-hidden="true"
              >
                {accountInitial}
              </Tile>
            </MenuTrigger>
            <MenuContent
              side={isMobile ? "top" : "right"}
              align="end"
              className="w-[var(--popover-w)] max-w-[calc(100vw-var(--space-6))]"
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
                    <Chip variant="plan">{DEMO_ACCOUNT.plan}</Chip>
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {currentAccount.email}
                  </span>
                </span>
              </div>
              <MenuItem onClick={handleLogout}>
                <Icon name="log-out" size="md" aria-hidden />
                Выйти
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>
      </Rail>

      {sidebarOpen && sidebar ? (
        <>
          <button
            type="button"
            aria-label="Закрыть боковую панель"
            onClick={() => setSidebarOpen(false, pathname)}
            className="fixed inset-0 z-30 hidden border-0 bg-backdrop p-0 max-md:block"
          />
          <div className="ds-sidebar-in flex h-full shrink-0 max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-40 max-md:h-dvh max-md:w-[min(86vw,320px)] max-md:animate-none max-md:shadow-pop">
            {sidebar}
          </div>
        </>
      ) : null}

      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-bg">
        {children}
      </main>

      <CommandPaletteDialog
        onSelectFolder={(folderId) => {
          setActiveFolderId(folderId, pathname);
          setActiveRailSection("folders", pathname);
          router.push(routes.folder(folderId));
        }}
      />

      <Toaster />
    </div>
  );
}
