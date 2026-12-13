"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import {
  libraryAgentsQueryOptions,
  myAgentsQueryOptions,
} from "@/entities/agent";
import {
  AgentLibraryBrowser,
  AgentLibraryDetail,
  AgentUpdateDialog,
  useManageAgentsStore,
} from "@/features/manage-agents";
import { routes } from "@/shared/config/routes";

/**
 * Экран «Библиотека агентов» (`AgentLibrary.dc.html@37f6649`):
 * полноэкранный контейнер без `WorkspaceHeader` и без сайдбара.
 * `/library` открывает 3-колоночный каталог из 18 агентов, а выбор карточки
 * или `/library?agent=l1` — полностраничный просмотр агента со встроенной аналитикой.
 */
export function LibraryView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryAgentId = searchParams.get("agent");

  const selectAgent = useManageAgentsStore((state) => state.selectAgent);
  const updateDialog = useManageAgentsStore((state) => state.updateDialog);
  const openUpdateDialog = useManageAgentsStore(
    (state) => state.openUpdateDialog
  );

  const [localOverride, setLocalOverride] = useState<{
    forQuery: string | null;
    agentId: string | null;
  } | null>(null);

  const selectedLibraryId =
    localOverride && localOverride.forQuery === queryAgentId
      ? localOverride.agentId
      : queryAgentId;

  const { data: libraryItems = [] } = useQuery(libraryAgentsQueryOptions());
  const { data: myAgents = [] } = useQuery(myAgentsQueryOptions());

  const activeLibraryItem =
    (selectedLibraryId
      ? libraryItems.find((item) => item.id === selectedLibraryId)
      : undefined) ?? null;

  const installedAgent = activeLibraryItem
    ? (myAgents.find(
        (agent) =>
          agent.id === activeLibraryItem.installedAgentId ||
          agent.librarySourceId === activeLibraryItem.id
      ) ?? null)
    : null;

  const updateTargetAgent =
    myAgents.find((agent) => agent.id === updateDialog.agentId) ?? null;

  function handleSelectAgent(agentId: string) {
    setLocalOverride({ forQuery: queryAgentId, agentId });
    router.replace(`${routes.library}?agent=${encodeURIComponent(agentId)}`);
  }

  function handleBackToCatalog() {
    setLocalOverride({ forQuery: queryAgentId, agentId: null });
    router.replace(routes.library);
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-bg">
      <div className="min-h-0 flex-1 overflow-y-auto">
        {activeLibraryItem ? (
          <AgentLibraryDetail
            key={activeLibraryItem.id}
            item={activeLibraryItem}
            installedAgent={installedAgent}
            onBack={handleBackToCatalog}
            onInstalled={(agentId) => selectAgent(agentId)}
            onOpenUpdate={(agent) => openUpdateDialog(agent)}
          />
        ) : (
          <AgentLibraryBrowser onSelectAgent={handleSelectAgent} />
        )}
      </div>

      <AgentUpdateDialog agent={updateTargetAgent} />
    </div>
  );
}
