"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  AgentGlyph,
  agentDetailQueryOptions,
  createDefaultPermissionPolicy,
  folderAgentsQueryOptions,
  myAgentsQueryOptions,
  type AgentRecord,
} from "@/entities/agent";
import {
  AgentEditor,
  useAgentMutations,
  useManageAgentsStore,
} from "@/features/manage-agents";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { useIsMobile } from "@/shared/lib/use-is-mobile";
import { Button } from "@/shared/ui/button";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import {
  useWorkspaceShellStore,
  useWorkspaceSidebarState,
} from "@/widgets/workspace-shell";

export interface AgentsViewProps {
  /** Идентификатор агента, переданный маршрутом до чтения query-параметров. */
  initialAgentId?: string | null;
  /** Идентификатор папки, если редактор открыт в контексте конкретной папки. */
  folderId?: string | null;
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
 * Экран «Мои агенты» (MvpAgents):
 * единая шапка `WorkspaceHeader` со scope «Мои агенты» и плиткой агента,
 * полноширинный лист `.agent-sheet` на `bg-surface` с плавающим островком действий внизу.
 */
export function AgentsView({
  initialAgentId = null,
  folderId = null,
}: AgentsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();
  const queryAgentId = initialAgentId ?? searchParams.get("agent");
  const resolvedFolderId = folderId ?? searchParams.get("folder");

  const { pathname, sidebarOpen, toggleSidebar } = useWorkspaceSidebarState();
  const setSidebarOpen = useWorkspaceShellStore(
    (state) => state.setSidebarOpen
  );

  const selectedAgentId = useManageAgentsStore(
    (state) => state.selectedAgentId
  );
  const selectAgent = useManageAgentsStore((state) => state.selectAgent);
  const createDialog = useManageAgentsStore((state) => state.createDialog);
  const closeCreateDialog = useManageAgentsStore(
    (state) => state.closeCreateDialog
  );

  const { data: myAgents = [] } = useQuery(myAgentsQueryOptions());
  const { data: folderAgents = [] } = useQuery({
    ...folderAgentsQueryOptions(resolvedFolderId ?? ""),
    enabled: Boolean(resolvedFolderId),
  });
  const { data: requestedDetail } = useQuery({
    ...agentDetailQueryOptions(queryAgentId ?? ""),
    enabled: Boolean(queryAgentId),
  });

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

  const [dirtyState, setDirtyState] = useState<{
    agentId: string | null;
    dirty: boolean;
  }>({ agentId: null, dirty: false });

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

  const isActiveDirty =
    Boolean(activeAgent) &&
    dirtyState.agentId === activeAgent?.id &&
    dirtyState.dirty;

  const headerScope = resolvedFolderId ? "Агенты" : "Мои агенты";

  function handleSelectAgent(nextId: string | null) {
    if (isMobile) {
      setSidebarOpen(false, pathname);
    }
    selectAgent(nextId);
    setLocalOverride({ forQuery: queryAgentId, agentId: nextId });
    if (queryAgentId && !resolvedFolderId && nextId !== queryAgentId) {
      router.replace(routes.agents);
    }
  }

  function handleCreateAgent(targetFolderId?: string | null) {
    const scopeFolderId =
      targetFolderId !== undefined ? targetFolderId : resolvedFolderId;
    const now = getNow();
    const created = createAgent({
      id: nextCustomAgentId(allAgents),
      name: "Новый агент",
      description: "",
      instruction: "",
      icon: { kind: "letter", letter: "Н", hue: "accent" },
      model: {
        auto: true,
        modelId: "deepseek/deepseek-v4.1-flash",
        depth: "flex",
        history: "compress",
        temperature: 0.5,
        topP: 0.95,
        maxTokens: 4096,
      },
      permissions: createDefaultPermissionPolicy(),
      kbIds: [],
      tags: [],
      scope: scopeFolderId
        ? { kind: "local", folderId: scopeFolderId }
        : { kind: "global", linkedFolderIds: [] },
      memory: [],
      folderMemory: {},
      createdAt: now,
      updatedAt: now,
    });
    handleSelectAgent(created.id);
  }

  const createAgentRef = useRef(handleCreateAgent);
  useEffect(() => {
    createAgentRef.current = handleCreateAgent;
  });

  useEffect(() => {
    if (!createDialog.open) return;
    const targetFolder = createDialog.folderId;
    closeCreateDialog();
    createAgentRef.current(targetFolder);
  }, [createDialog.open, createDialog.folderId, closeCreateDialog]);

  const prevSelectedAgentRef = useRef(selectedAgentId);
  useEffect(() => {
    if (prevSelectedAgentRef.current !== selectedAgentId) {
      prevSelectedAgentRef.current = selectedAgentId;
      if (isMobile) {
        setSidebarOpen(false, pathname);
      }
    }
  }, [isMobile, pathname, selectedAgentId, setSidebarOpen]);

  function handleAgentDeleted() {
    const remaining = allAgents.filter((item) => item.id !== activeAgent?.id);
    handleSelectAgent(remaining[0]?.id ?? null);
  }

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col bg-surface">
      <WorkspaceHeader
        ariaLabel="Агент"
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        breadcrumbs={[headerScope]}
        tileSlot={
          activeAgent ? <AgentGlyph icon={activeAgent.icon} size="xs" /> : null
        }
        title={activeAgent?.name ?? headerScope}
        savedLabel={activeAgent && !isActiveDirty ? "Сохранено" : undefined}
        statusSlot={
          activeAgent && isActiveDirty ? (
            <span
              title="Есть несохранённые правки"
              className="inline-flex flex-none items-center justify-center"
            >
              <StatusIndicator status="dot-accent" decorative />
            </span>
          ) : undefined
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        {activeAgent ? (
          <AgentEditor
            key={activeAgent.id}
            agent={activeAgent}
            folderId={resolvedFolderId ?? undefined}
            onDirtyChange={(dirty) =>
              setDirtyState({ agentId: activeAgent.id, dirty })
            }
            onDeleted={handleAgentDeleted}
            onSelectAgent={handleSelectAgent}
          />
        ) : (
          <div className="mx-auto box-border flex w-full max-w-[calc(var(--column-w)+var(--space-5))] flex-col px-[var(--space-10)] py-[var(--space-10)] max-md:px-[var(--space-4)] max-md:py-[var(--space-6)]">
            <section
              aria-label="Пустой список агентов"
              className="flex flex-col items-start gap-[var(--space-3)] rounded-lg border border-line bg-surface p-[var(--space-6)]"
            >
              <p className="m-0 text-[length:var(--text-base)] text-muted">
                Агентов пока нет — создайте своего.
              </p>
              <div className="flex items-center gap-[var(--space-2)]">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleCreateAgent()}
                >
                  Создать агента
                </Button>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
