"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { myAgentsQueryOptions } from "@/entities/agent";
import {
  AgentLibraryBrowser,
  AgentUpdateDialog,
  useManageAgentsStore,
} from "@/features/manage-agents";
import { routes } from "@/shared/config/routes";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import { useWorkspaceShellStore } from "@/widgets/workspace-shell";

/**
 * Экран «Библиотека агентов» (`AgentLibrary.dc.html`):
 * полноширинная сетка `catalog-w: 1120px` с шапкой `WorkspaceHeader`, поиском,
 * фильтрами по категориям и плоским `#тегам`, предпросмотром, установкой
 * в «Мои агенты» и диалогом выборочного обновления `AgentUpdateDialog`.
 */
export function LibraryView() {
  const sidebarOpen = useWorkspaceShellStore((state) => state.sidebarOpen);
  const toggleSidebar = useWorkspaceShellStore((state) => state.toggleSidebar);

  const selectAgent = useManageAgentsStore((state) => state.selectAgent);
  const updateDialog = useManageAgentsStore((state) => state.updateDialog);
  const openUpdateDialog = useManageAgentsStore(
    (state) => state.openUpdateDialog
  );

  const { data: myAgents = [] } = useQuery(myAgentsQueryOptions());

  const agentsWithUpdates = myAgents.filter((agent) =>
    Boolean(agent.pendingUpdate)
  );
  const updateTargetAgent =
    myAgents.find((agent) => agent.id === updateDialog.agentId) ?? null;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-bg">
      <WorkspaceHeader
        ariaLabel="Библиотека агентов"
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        icon="layout-grid"
        title="Библиотека агентов"
        actions={
          <Link
            href={routes.agents}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <Icon name="agents" size="sm" aria-hidden />
            Мои агенты
          </Link>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[var(--catalog-w)] flex-col gap-[var(--space-5)] px-[var(--space-12)] pt-[var(--space-8)] pb-[var(--space-10)]">
          <div className="flex items-center gap-[var(--space-3)]">
            <h1 className="m-0 flex-1 text-[length:var(--text-2xl)] leading-[var(--leading-tight)] font-semibold tracking-[-0.01em] text-ink">
              Библиотека агентов
            </h1>
            <Link
              href={routes.agents}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Icon name="plus" size="sm" aria-hidden />
              Новый агент
            </Link>
          </div>

          {agentsWithUpdates.length > 0 ? (
            <section
              aria-label="Доступные обновления агентов"
              className="flex flex-col gap-[var(--space-2)]"
            >
              {agentsWithUpdates.map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between gap-[var(--space-3)] rounded-lg border border-info/30 bg-info-tint px-[var(--space-3)] py-[var(--space-2-5)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[length:var(--text-sm)] font-medium text-ink">
                      {`Доступно обновление для «${agent.name}» · v${agent.pendingUpdate?.version ?? 1}`}
                    </div>
                    {agent.pendingUpdate?.note ? (
                      <div className="truncate text-[length:var(--text-xs)] text-muted">
                        {agent.pendingUpdate.note}
                      </div>
                    ) : null}
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => openUpdateDialog(agent)}
                  >
                    Обновить
                  </Button>
                </div>
              ))}
            </section>
          ) : null}

          <AgentLibraryBrowser
            onInstalled={(agentId) => selectAgent(agentId)}
          />
        </div>
      </div>

      <AgentUpdateDialog agent={updateTargetAgent} />
    </div>
  );
}
