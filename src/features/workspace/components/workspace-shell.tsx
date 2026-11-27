"use client";

import type { Route } from "next";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense, useEffect } from "react";
import { Group, Panel } from "react-resizable-panels";

import { ResizeHandle } from "@/components/ui/resize-handle";
import { Toaster } from "@/components/ui/toaster";
import { AgentDialogs } from "@/features/agents/components/agent-dialogs";
import { AgentScreen } from "@/features/agents/components/agent-screen";
import { CreateDialog } from "@/features/library/components/create-dialog";
import { PresetPanel } from "@/features/presets/components/preset-editor";
import { PublishDialog } from "@/features/presets/components/publish-dialog";
import { TariffDialog } from "@/features/profile/components/tariff-dialog";
import {
  ActivityBar,
  ActivityBarPlaceholder,
} from "@/features/workspace/components/activity-bar";
import { Sidebar } from "@/features/workspace/components/sidebar";
import { useActiveSidebarSection } from "@/features/workspace/hooks";
import { isAgentsPath, isLibraryPath } from "@/lib/routes";
import { useAgentUiStore } from "@/stores/agent-ui";
import { usePresetPanelsStore } from "@/stores/presets";
import { useWorkspaceStore } from "@/stores/workspace";

/**
 * Каркас приложения: тулбар разделов, сворачиваемый сайдбар и экран.
 * Настройка агента папки занимает экран, пока адрес не сменится.
 * Редактор пресета остаётся справа и не заменяет экран.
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
      <PublishDialog />
      <AgentDialogs />
      <Suspense>
        <TariffDialog />
      </Suspense>
      <Toaster />
    </div>
  );
}

function WorkspaceLayout({ children }: { children: ReactNode }) {
  const section = useActiveSidebarSection();
  const presetId = usePresetPanelsStore((state) => state.editingId);
  const pathname = usePathname();
  const folderAgent = useAgentUiStore((state) => state.folderAgent);
  const closeFolderAgent = useAgentUiStore((state) => state.closeFolderAgent);
  const onAgents = isAgentsPath(pathname);
  const showFolderAgent =
    Boolean(folderAgent) && !onAgents && !isLibraryPath(pathname);
  const showPreset = Boolean(presetId) && !onAgents && !showFolderAgent;
  useRememberWorkspacePath();

  useEffect(() => {
    // На /agents агент папки — состояние страницы, его не сбрасывают.
    if (isAgentsPath(pathname)) return;
    closeFolderAgent();
  }, [pathname, closeFolderAgent]);

  return (
    <Group
      orientation="horizontal"
      className="min-w-0 flex-1"
      data-sidebar={section ?? "closed"}
    >
      {section && (
        <Panel
          id="sidebar"
          defaultSize={section === "sources" ? 279 : 260}
          minSize={220}
          maxSize={380}
          groupResizeBehavior="preserve-pixel-size"
        >
          <Sidebar section={section} />
        </Panel>
      )}
      {section && <ResizeHandle />}
      <Panel id="screen" minSize={480}>
        <main className="h-full min-w-0">
          {showFolderAgent && folderAgent ? (
            <Suspense>
              <AgentScreen
                agentId={folderAgent.agentId}
                place="folder"
                folderId={folderAgent.folderId}
              />
            </Suspense>
          ) : (
            children
          )}
        </main>
      </Panel>
      {presetId && showPreset && <ResizeHandle />}
      {presetId && showPreset && (
        <Panel
          id="preset"
          defaultSize={340}
          minSize={300}
          maxSize={440}
          groupResizeBehavior="preserve-pixel-size"
        >
          <Suspense>
            <PresetPanel presetId={presetId} />
          </Suspense>
        </Panel>
      )}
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
    if (!isLibraryPath(pathname) && !isAgentsPath(pathname)) {
      rememberWorkspacePath(pathname as Route);
    }
  }, [pathname, rememberWorkspacePath]);
}
