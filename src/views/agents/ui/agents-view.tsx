"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  agentDetailQueryOptions,
  createDefaultPermissionPolicy,
  folderAgentsQueryOptions,
  myAgentsQueryOptions,
  type AgentRecord,
} from "@/entities/agent";
import { folderTreeQueryOptions } from "@/entities/folder";
import {
  AgentEditor,
  AgentPublishDialog,
  AgentUpdateDialog,
  useAgentMutations,
  useManageAgentsStore,
} from "@/features/manage-agents";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import { useWorkspaceShellStore } from "@/widgets/workspace-shell";

export interface AgentsViewProps {
  /** Идентификатор агента, переданный маршрутом до чтения query-параметров. */
  initialAgentId?: string | null;
  /** Идентификатор папки, если редактор открыт в контексте конкретной папки. */
  folderId?: string | null;
  /** Сразу открыть диалог публикации выбранного агента (`?publish=1`). */
  openPublish?: boolean;
}

function nextCustomAgentId(existing: readonly AgentRecord[]): string {
  const used = new Set(existing.map((item) => item.id));
  let index = existing.length + 1;
  let candidate = `ag-new-${index}`;
  while (used.has(candidate)) {
    index += 1;
    candidate = `ag-new-${index}`;
  }
  return candidate;
}

/**
 * Экран «Мои агенты» (`MyAgents.dc.html` и `AgentPublish.dc.html`):
 * шапка `WorkspaceHeader`, редактор выбранного агента (`AgentEditor`),
 * диалоги публикации (`AgentPublishDialog`) и выборочного обновления (`AgentUpdateDialog`).
 */
export function AgentsView({
  initialAgentId = null,
  folderId = null,
  openPublish = false,
}: AgentsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryAgentId = initialAgentId ?? searchParams.get("agent");
  const resolvedFolderId = folderId ?? searchParams.get("folder");
  const shouldOpenPublish = openPublish || searchParams.get("publish") === "1";

  const sidebarOpen = useWorkspaceShellStore((state) => state.sidebarOpen);
  const toggleSidebar = useWorkspaceShellStore((state) => state.toggleSidebar);

  const selectedAgentId = useManageAgentsStore(
    (state) => state.selectedAgentId
  );
  const selectAgent = useManageAgentsStore((state) => state.selectAgent);
  const publishDialog = useManageAgentsStore((state) => state.publishDialog);
  const openPublishDialog = useManageAgentsStore(
    (state) => state.openPublishDialog
  );
  const updateDialog = useManageAgentsStore((state) => state.updateDialog);

  const { data: myAgents = [] } = useQuery(myAgentsQueryOptions());
  const { data: folderAgents = [] } = useQuery({
    ...folderAgentsQueryOptions(resolvedFolderId ?? ""),
    enabled: Boolean(resolvedFolderId),
  });
  const { data: requestedDetail } = useQuery({
    ...agentDetailQueryOptions(queryAgentId ?? ""),
    enabled: Boolean(queryAgentId),
  });
  const { data: folderTree } = useQuery(folderTreeQueryOptions());

  const { createAgent } = useAgentMutations();

  const agentById = new Map<string, AgentRecord>();
  for (const agent of folderAgents) {
    agentById.set(agent.id, agent);
  }
  for (const agent of myAgents) {
    if (!agentById.has(agent.id)) {
      agentById.set(agent.id, agent);
    }
  }
  if (requestedDetail && !agentById.has(requestedDetail.id)) {
    agentById.set(requestedDetail.id, requestedDetail);
  }
  const allAgents = Array.from(agentById.values());

  // Локальный выбор внутри текущего URL (не сбрасывает `?folder=` при создании копии).
  const [localOverride, setLocalOverride] = useState<{
    forQuery: string | null;
    agentId: string | null;
  } | null>(null);

  // Синхронизируем выбор агента при смене `?agent=<id>` в URL, не перетирая ручной выбор.
  const syncedQueryAgentRef = useRef<string | null>(null);
  useEffect(() => {
    if (queryAgentId && syncedQueryAgentRef.current !== queryAgentId) {
      syncedQueryAgentRef.current = queryAgentId;
      selectAgent(queryAgentId);
    }
  }, [queryAgentId, selectAgent]);

  const overrideAgentId =
    localOverride && localOverride.forQuery === queryAgentId
      ? localOverride.agentId
      : null;

  // Приоритет ручного переключения на текущем URL, затем `?agent=<id>`, затем стор.
  const activeAgent =
    (overrideAgentId ? agentById.get(overrideAgentId) : undefined) ??
    (queryAgentId ? agentById.get(queryAgentId) : undefined) ??
    (selectedAgentId ? agentById.get(selectedAgentId) : undefined) ??
    allAgents[0] ??
    null;

  // Открываем диалог публикации один раз при входе по `?publish=1`, дождавшись нужного `?agent=<id>`.
  const openedPublishForRef = useRef<string | null>(null);
  useEffect(() => {
    const matchesRequestedAgent =
      !queryAgentId || activeAgent?.id === queryAgentId;
    if (
      shouldOpenPublish &&
      activeAgent &&
      matchesRequestedAgent &&
      activeAgent.scope.kind === "global" &&
      openedPublishForRef.current !== activeAgent.id
    ) {
      openedPublishForRef.current = activeAgent.id;
      openPublishDialog(activeAgent);
    }
  }, [shouldOpenPublish, queryAgentId, activeAgent, openPublishDialog]);

  const localScopeFolderId =
    activeAgent?.scope.kind === "local" ? activeAgent.scope.folderId : null;
  const breadcrumbFolderId = localScopeFolderId ?? resolvedFolderId;
  const activeFolderName = breadcrumbFolderId
    ? (folderTree?.folders.find((folder) => folder.id === breadcrumbFolderId)
        ?.name ?? "Папка")
    : "Мои агенты";

  const publishTargetAgent =
    (publishDialog.agentId
      ? agentById.get(publishDialog.agentId)
      : undefined) ?? activeAgent;
  const updateTargetAgent =
    (updateDialog.agentId ? agentById.get(updateDialog.agentId) : undefined) ??
    activeAgent;

  function handleSelectAgent(nextId: string | null) {
    selectAgent(nextId);
    setLocalOverride({ forQuery: queryAgentId, agentId: nextId });
    if (queryAgentId && !resolvedFolderId && nextId !== queryAgentId) {
      router.replace(routes.agents);
    }
  }

  function handleCreateAgent() {
    const now = getNow();
    const created = createAgent({
      id: nextCustomAgentId(allAgents),
      name: "Новый агент",
      description: "",
      instruction: "",
      icon: { kind: "letter", letter: "Н", hue: "accent" },
      model: {
        auto: true,
        modelId: "sonnet-5.5",
        depth: "flex",
        history: "compress",
        temperature: 0.5,
        topP: 0.95,
        maxTokens: 4096,
      },
      permissions: createDefaultPermissionPolicy(),
      kbIds: [],
      tags: [],
      scope: resolvedFolderId
        ? { kind: "local", folderId: resolvedFolderId }
        : { kind: "global", linkedFolderIds: [] },
      memory: [],
      folderMemory: {},
      createdAt: now,
      updatedAt: now,
    });
    handleSelectAgent(created.id);
  }

  function handleAgentDeleted() {
    const remaining = allAgents.filter((item) => item.id !== activeAgent?.id);
    handleSelectAgent(remaining[0]?.id ?? null);
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-bg">
      <WorkspaceHeader
        ariaLabel="Агент"
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        breadcrumbs={[activeFolderName]}
        icon="agents"
        title={activeAgent?.name ?? "Мои агенты"}
        savedLabel={activeAgent ? "Сохранено" : undefined}
        actions={
          <div className="flex items-center gap-[var(--space-1-5)]">
            <Link
              href={routes.library}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <Icon name="layout-grid" size="sm" aria-hidden />
              Библиотека
            </Link>
            <Button variant="outline" size="sm" onClick={handleCreateAgent}>
              <Icon name="plus" size="sm" aria-hidden />
              Новый агент
            </Button>
          </div>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[var(--column-w)] flex-col px-[var(--space-6)] py-[var(--space-6)]">
          {activeAgent ? (
            <AgentEditor
              key={activeAgent.id}
              agent={activeAgent}
              folderId={resolvedFolderId ?? undefined}
              onDeleted={handleAgentDeleted}
              onSelectAgent={handleSelectAgent}
            />
          ) : (
            <section
              aria-label="Пустой список агентов"
              className="flex flex-col items-start gap-[var(--space-3)] rounded-lg border border-line bg-surface p-[var(--space-6)]"
            >
              <p className="m-0 text-[length:var(--text-base)] text-muted">
                Агентов пока нет — создайте своего или добавьте готового из
                библиотеки.
              </p>
              <div className="flex items-center gap-[var(--space-2)]">
                <Button variant="primary" size="sm" onClick={handleCreateAgent}>
                  Создать агента
                </Button>
                <Link
                  href={routes.library}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Открыть библиотеку
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>

      <AgentPublishDialog agent={publishTargetAgent} />
      <AgentUpdateDialog agent={updateTargetAgent} />
    </div>
  );
}
