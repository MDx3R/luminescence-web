"use client";

import type { Route } from "next";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense, useEffect } from "react";
import { Group, Panel } from "react-resizable-panels";

import { ResizeHandle } from "@/components/ui/resize-handle";
import { Toaster } from "@/components/ui/toaster";
import { CreateDialog } from "@/features/library/components/create-dialog";
import {
  ActivityBar,
  ActivityBarPlaceholder,
} from "@/features/workspace/components/activity-bar";
import { Sidebar } from "@/features/workspace/components/sidebar";
import { useActiveSidebarSection } from "@/features/workspace/hooks";
import { isLibraryPath } from "@/lib/routes";
import { useWorkspaceStore } from "@/stores/workspace";

/**
 * Каркас приложения: тулбар разделов, сворачиваемый сайдбар и экран.
 * Сайдбар никогда не заменяет экран: открытый редактор остаётся на месте.
 *
 * Тулбар и сайдбар зависят от адреса. Для известных демо-маршрутов адрес
 * известен при сборке; для остальных части каркаса ждут его в Suspense.
 */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden">
      <Suspense fallback={<ActivityBarPlaceholder />}>
        <ActivityBar />
      </Suspense>
      <Suspense fallback={<main className="min-w-0 flex-1">{children}</main>}>
        <WorkspaceLayout>{children}</WorkspaceLayout>
      </Suspense>
      <CreateDialog />
      <Toaster />
    </div>
  );
}

function WorkspaceLayout({ children }: { children: ReactNode }) {
  const section = useActiveSidebarSection();
  useRememberWorkspacePath();

  return (
    <Group orientation="horizontal" className="min-w-0 flex-1">
      {section && (
        <Panel
          id="sidebar"
          defaultSize={260}
          minSize={220}
          maxSize={380}
          groupResizeBehavior="preserve-pixel-size"
        >
          <Sidebar section={section} />
        </Panel>
      )}
      {section && <ResizeHandle />}
      <Panel id="screen" minSize={480}>
        <main className="h-full min-w-0">{children}</main>
      </Panel>
    </Group>
  );
}

/** Запоминает последний экран вне библиотеки, чтобы вернуться на него. */
function useRememberWorkspacePath() {
  const pathname = usePathname();
  const rememberWorkspacePath = useWorkspaceStore(
    (state) => state.rememberWorkspacePath
  );

  useEffect(() => {
    // usePathname типизирован как string, но это всегда открытый сейчас маршрут.
    if (!isLibraryPath(pathname)) rememberWorkspacePath(pathname as Route);
  }, [pathname, rememberWorkspacePath]);
}
