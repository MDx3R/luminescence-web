"use client";

import { useQueryClient, type QueryClient } from "@tanstack/react-query";

import {
  addAgentFolderMemory,
  agentQueryKeys,
  applyLibraryUpdate,
  copyToMyAgents,
  makeLocalCopy,
  mapLuminaryAssistant,
  moveToMyAgents,
  removeAgentFromList,
  updateAgentInList,
  type AgentMemoryEntry,
  type AgentRecord,
  type AgentUpdateSelection,
  type LibraryAgentItem,
  type LuminaryAssistantDetailDto,
} from "@/entities/agent";
import type { AgentPublishVisibility } from "@/features/manage-agents/model/store";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { apiRequest, type LuminaryIdResponse } from "@/shared/api/http-client";
import { getNow } from "@/shared/lib/clock";
import { useToastStore } from "@/shared/model/toast";

let agentSequence = 0;

function nextAgentId(prefix: string): string {
  agentSequence += 1;
  return `${prefix}-${agentSequence}`;
}

function syncAgentAcrossCaches(
  queryClient: QueryClient,
  updated: AgentRecord
): void {
  queryClient.setQueryData<AgentRecord | null>(
    agentQueryKeys.detail(updated.id),
    updated
  );

  queryClient.setQueryData<AgentRecord[]>(
    agentQueryKeys.myList(),
    (current) => {
      if (!current) return current;
      const exists = current.some((item) => item.id === updated.id);
      if (updated.scope.kind === "global") {
        return exists
          ? updateAgentInList(current, updated)
          : [updated, ...current];
      }
      return exists ? removeAgentFromList(current, updated.id) : current;
    }
  );

  const folderIds =
    updated.scope.kind === "local"
      ? [updated.scope.folderId]
      : updated.scope.linkedFolderIds;

  for (const folderId of folderIds) {
    queryClient.setQueryData<AgentRecord[]>(
      agentQueryKeys.folderList(folderId),
      (current) => {
        if (!current) return current;
        const exists = current.some((item) => item.id === updated.id);
        return exists
          ? updateAgentInList(current, updated)
          : [...current, updated];
      }
    );
  }
}

/** Набор мутаций TanStack Query для управления агентами без обхода кеша. */
export function useAgentMutations() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  function saveAgent(updated: AgentRecord, toastMessage?: string): AgentRecord {
    const next: AgentRecord = {
      ...updated,
      updatedAt: getNow(),
    };
    syncAgentAcrossCaches(queryClient, next);
    if (toastMessage) {
      showToast(toastMessage);
    }
    if (isApiEnabled() && isUuid(next.id)) {
      const encodedId = encodeURIComponent(next.id);
      void Promise.all([
        apiRequest<void>(`/api/v1/assistants/${encodedId}`, {
          method: "PUT",
          body: {
            name: next.name,
            description: next.description,
            tags: [...next.tags],
          },
        }),
        apiRequest<void>(`/api/v1/assistants/${encodedId}/instructions`, {
          method: "PUT",
          body: { prompt: next.instruction },
        }),
      ]).catch(() => {
        showToast("Не удалось сохранить изменения агента на сервере");
      });
    }
    return next;
  }

  function createAgent(agent: AgentRecord): AgentRecord {
    syncAgentAcrossCaches(queryClient, agent);
    showToast(`Агент «${agent.name}» создан`);
    if (isApiEnabled()) {
      void apiRequest<LuminaryIdResponse>("/api/v1/assistants/", {
        method: "POST",
        body: {
          name: agent.name,
          description: agent.description,
          prompt: agent.instruction || null,
        },
      })
        .then(({ id }) =>
          apiRequest<LuminaryAssistantDetailDto>(
            `/api/v1/assistants/${encodeURIComponent(id)}`
          )
        )
        .then((dto) => {
          const serverAgent = mapLuminaryAssistant(dto);
          queryClient.setQueryData<AgentRecord[]>(
            agentQueryKeys.myList(),
            (current) =>
              current
                ? [
                    serverAgent,
                    ...current.filter(
                      (item) =>
                        item.id !== agent.id && item.id !== serverAgent.id
                    ),
                  ]
                : [serverAgent]
          );
          queryClient.setQueryData(
            agentQueryKeys.detail(serverAgent.id),
            serverAgent
          );
        })
        .catch(() => {
          showToast("Не удалось создать агента на сервере");
        });
    }
    return agent;
  }

  function duplicateAgent(agent: AgentRecord): AgentRecord {
    const now = getNow();
    const copy: AgentRecord = {
      ...agent,
      id: nextAgentId("ag-copy"),
      name: `${agent.name} (копия)`,
      memory: [],
      folderMemory: {},
      publication: undefined,
      createdAt: now,
      updatedAt: now,
    };
    syncAgentAcrossCaches(queryClient, copy);
    showToast("Создана копия · память не копируется");
    if (isApiEnabled()) {
      void apiRequest<LuminaryIdResponse>(
        `/api/v1/assistants/${encodeURIComponent(agent.id)}/clone`,
        { method: "POST" }
      )
        .then(({ id }) =>
          apiRequest<LuminaryAssistantDetailDto>(
            `/api/v1/assistants/${encodeURIComponent(id)}`
          )
        )
        .then((dto) => {
          const serverCopy = mapLuminaryAssistant(dto);
          queryClient.setQueryData<AgentRecord[]>(
            agentQueryKeys.myList(),
            (current) =>
              current
                ? [
                    serverCopy,
                    ...current.filter(
                      (item) => item.id !== copy.id && item.id !== serverCopy.id
                    ),
                  ]
                : [serverCopy]
          );
          queryClient.setQueryData(
            agentQueryKeys.detail(serverCopy.id),
            serverCopy
          );
        })
        .catch(() => {
          showToast("Не удалось клонировать агента на сервере");
        });
    }
    return copy;
  }

  function deleteAgent(agent: AgentRecord): void {
    const previousMy = queryClient.getQueryData<AgentRecord[]>(
      agentQueryKeys.myList()
    );
    const affectedFolderIds =
      agent.scope.kind === "local"
        ? [agent.scope.folderId]
        : [...agent.scope.linkedFolderIds];
    const previousFolders = new Map<string, AgentRecord[] | undefined>();
    for (const folderId of affectedFolderIds) {
      previousFolders.set(
        folderId,
        queryClient.getQueryData<AgentRecord[]>(
          agentQueryKeys.folderList(folderId)
        )
      );
      queryClient.setQueryData<AgentRecord[]>(
        agentQueryKeys.folderList(folderId),
        (current) =>
          current ? removeAgentFromList(current, agent.id) : current
      );
    }

    queryClient.setQueryData<AgentRecord[]>(
      agentQueryKeys.myList(),
      (current) => (current ? removeAgentFromList(current, agent.id) : current)
    );
    queryClient.setQueryData<AgentRecord | null>(
      agentQueryKeys.detail(agent.id),
      null
    );

    if (isApiEnabled()) {
      showToast(`Агент «${agent.name}» удалён`);
      void apiRequest<void>(
        `/api/v1/assistants/${encodeURIComponent(agent.id)}`,
        { method: "DELETE" }
      ).catch(() => {
        if (previousMy) {
          queryClient.setQueryData(agentQueryKeys.myList(), previousMy);
        }
        for (const [folderId, prev] of previousFolders.entries()) {
          if (prev) {
            queryClient.setQueryData(agentQueryKeys.folderList(folderId), prev);
          }
        }
        queryClient.setQueryData(agentQueryKeys.detail(agent.id), agent);
        showToast("Не удалось удалить агента на сервере");
      });
      return;
    }

    showToast(`Агент «${agent.name}» удалён`, {
      label: "Отменить",
      onSelect: () => {
        if (previousMy) {
          queryClient.setQueryData(agentQueryKeys.myList(), previousMy);
        }
        for (const [folderId, prev] of previousFolders.entries()) {
          if (prev) {
            queryClient.setQueryData(agentQueryKeys.folderList(folderId), prev);
          }
        }
        queryClient.setQueryData(agentQueryKeys.detail(agent.id), agent);
      },
    });
  }

  function moveAgentToMyAgents(agent: AgentRecord): AgentRecord {
    const moved = moveToMyAgents(agent, getNow());
    syncAgentAcrossCaches(queryClient, moved);
    showToast("Агент перенесён в «Мои агенты»");
    return moved;
  }

  function copyAgentToMyAgents(agent: AgentRecord): AgentRecord {
    const copied = copyToMyAgents(agent, nextAgentId("ag-my"), getNow());
    syncAgentAcrossCaches(queryClient, copied);
    showToast("Копия сохранена в «Мои агенты»");
    return copied;
  }

  function makeLocalAgentCopy(
    agent: AgentRecord,
    folderId: string
  ): AgentRecord {
    const localCopy = makeLocalCopy(
      agent,
      folderId,
      nextAgentId("ag-local"),
      getNow()
    );
    syncAgentAcrossCaches(queryClient, localCopy);
    showToast("Создана локальная копия в папке");
    return localCopy;
  }

  function publishAgent(
    agent: AgentRecord,
    options: {
      visibility: AgentPublishVisibility;
      attachKnowledgeBases: boolean;
      selectedKbIds: readonly string[];
      changelog: string;
    }
  ): AgentRecord {
    const now = getNow();
    const nextVersion = (agent.publication?.version ?? 0) + 1;
    const isUpdate = Boolean(agent.publication);
    const updated: AgentRecord = {
      ...agent,
      publication: {
        publishedAt: now,
        version: nextVersion,
        copiesCount: agent.publication?.copiesCount ?? 0,
        changelog: options.changelog.trim() || undefined,
      },
      updatedAt: now,
    };

    syncAgentAcrossCaches(queryClient, updated);

    if (options.visibility === "all") {
      queryClient.setQueryData<LibraryAgentItem[]>(
        agentQueryKeys.library(),
        (current) => {
          if (!current) return current;
          const publishedItem: LibraryAgentItem = {
            id: `lib-${agent.id}`,
            name: updated.name,
            author: "Вы",
            official: false,
            category: "Мои публикации",
            description: updated.description,
            instruction: updated.instruction,
            icon: updated.icon,
            model: updated.model,
            permissions: updated.permissions,
            kbIds: options.attachKnowledgeBases
              ? [...options.selectedKbIds]
              : [],
            tags: [...updated.tags],
            copiesCount: updated.publication?.copiesCount ?? 0,
            publishedAt: now,
            version: nextVersion,
            isOwn: true,
            installedAgentId: updated.id,
          };
          const exists = current.some((item) => item.id === publishedItem.id);
          return exists
            ? current.map((item) =>
                item.id === publishedItem.id ? publishedItem : item
              )
            : [publishedItem, ...current];
        }
      );
    }

    showToast(
      isUpdate
        ? "Публикация обновлена"
        : options.visibility === "link"
          ? "Опубликован по ссылке"
          : "Опубликован в библиотеке"
    );
    if (isApiEnabled()) {
      void apiRequest<void>(
        `/api/v1/assistants/${encodeURIComponent(agent.id)}/publish`,
        { method: "POST" }
      ).catch(() => {
        showToast("Не удалось опубликовать агента на сервере");
      });
    }
    return updated;
  }

  function applyAgentUpdate(
    agent: AgentRecord,
    selection: AgentUpdateSelection
  ): AgentRecord {
    const updated = applyLibraryUpdate(agent, selection, getNow());
    syncAgentAcrossCaches(queryClient, updated);
    showToast(`Агент «${updated.name}» обновлён · память и папки сохранены`);
    return updated;
  }

  function installLibraryAgent(item: LibraryAgentItem): AgentRecord {
    const now = getNow();
    const installed: AgentRecord = {
      id: nextAgentId("ag-lib"),
      name: item.name,
      description: item.description,
      instruction: item.instruction,
      icon: item.icon,
      model: { ...item.model },
      permissions: { ...item.permissions },
      kbIds: [...item.kbIds],
      tags: [...item.tags],
      scope: { kind: "global", linkedFolderIds: [] },
      memory: [],
      folderMemory: {},
      createdAt: now,
      updatedAt: now,
      librarySourceId: item.id,
      pendingUpdate: item.updateDiff,
    };

    syncAgentAcrossCaches(queryClient, installed);
    queryClient.setQueryData<LibraryAgentItem[]>(
      agentQueryKeys.library(),
      (current) =>
        current?.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                copiesCount: entry.copiesCount + 1,
                installedAgentId: installed.id,
              }
            : entry
        )
    );

    showToast(`«${item.name}» добавлен в «Мои агенты»`);
    if (isApiEnabled()) {
      void apiRequest<LuminaryIdResponse>(
        `/api/v1/assistants/${encodeURIComponent(item.id)}/clone`,
        { method: "POST" }
      )
        .then(({ id }) =>
          apiRequest<LuminaryAssistantDetailDto>(
            `/api/v1/assistants/${encodeURIComponent(id)}`
          )
        )
        .then((dto) => {
          const serverAgent = mapLuminaryAssistant(dto);
          queryClient.setQueryData<AgentRecord[]>(
            agentQueryKeys.myList(),
            (current) =>
              current
                ? [
                    serverAgent,
                    ...current.filter(
                      (entry) =>
                        entry.id !== installed.id && entry.id !== serverAgent.id
                    ),
                  ]
                : [serverAgent]
          );
          queryClient.setQueryData(
            agentQueryKeys.detail(serverAgent.id),
            serverAgent
          );
        })
        .catch(() => {
          showToast("Не удалось клонировать агента из библиотеки на сервере");
        });
    }
    return installed;
  }

  function addMemoryEntry(
    agent: AgentRecord,
    folderId: string | null,
    text: string
  ): AgentRecord {
    const trimmed = text.trim();
    if (!trimmed) return agent;
    const entry: AgentMemoryEntry = {
      id: nextAgentId("mem"),
      text: trimmed,
      createdAt: getNow(),
    };

    const updated = folderId
      ? addAgentFolderMemory(agent, folderId, entry)
      : {
          ...agent,
          memory: [...agent.memory, entry],
          updatedAt: entry.createdAt,
        };

    syncAgentAcrossCaches(queryClient, updated);
    showToast("Запись добавлена в память");
    return updated;
  }

  function clearMemory(agent: AgentRecord, folderId?: string): AgentRecord {
    const now = getNow();
    const updated: AgentRecord =
      folderId && agent.scope.kind === "global"
        ? {
            ...agent,
            folderMemory: { ...agent.folderMemory, [folderId]: [] },
            updatedAt: now,
          }
        : {
            ...agent,
            memory: [],
            updatedAt: now,
          };
    syncAgentAcrossCaches(queryClient, updated);
    showToast("Память агента очищена");
    return updated;
  }

  return {
    saveAgent,
    createAgent,
    duplicateAgent,
    deleteAgent,
    moveAgentToMyAgents,
    copyAgentToMyAgents,
    makeLocalAgentCopy,
    publishAgent,
    applyAgentUpdate,
    installLibraryAgent,
    addMemoryEntry,
    clearMemory,
  };
}
