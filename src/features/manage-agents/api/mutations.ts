"use client";

import { useQueryClient, type QueryClient } from "@tanstack/react-query";

import {
  addAgentFolderMemory,
  agentQueryKeys,
  applyLibraryUpdate,
  copyToMyAgents,
  makeLocalCopy,
  mapApiAgent,
  moveToMyAgents,
  removeAgentFromList,
  updateAgentInList,
  type AgentMemoryEntry,
  type AgentRecord,
  type AgentUpdateSelection,
  type ApiAgentDto,
  type LibraryAgentItem,
} from "@/entities/agent";
import {
  useManageAgentsStore,
  type AgentPublishVisibility,
} from "@/features/manage-agents/model/store";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";
import { getNow } from "@/shared/lib/clock";
import { useToastStore } from "@/shared/model/toast";

interface ApiAgentIdResponse {
  agent_id: string;
}

interface ApiImproveInstructionResponse {
  instruction: string;
}

let agentSequence = 0;

function nextAgentId(prefix: string): string {
  agentSequence += 1;
  return `${prefix}-${agentSequence}`;
}

const BACKEND_AGENT_GLYPHS = new Set<string>([
  "book",
  "shield-check",
  "compass",
  "flask-conical",
  "pencil",
  "chart-column",
  "globe",
  "code",
  "languages",
  "target",
  "lightbulb",
  "chat",
  "sigma",
  "star",
  "calendar",
  "agents",
  "leaf",
  "music",
  "scale",
  "heart",
  "graduation-cap",
  "rocket",
  "folder",
  "sparkles",
]);

const BACKEND_AGENT_HUES = new Set<string>([
  "accent",
  "teal",
  "csv",
  "amber",
  "danger",
  "rose",
  "tag",
  "slate",
]);

function serializeAgentIcon(icon: AgentRecord["icon"]): {
  glyph: string;
  hue: string;
} {
  const rawHue = "hue" in icon ? icon.hue : "accent";
  const hue = BACKEND_AGENT_HUES.has(rawHue) ? rawHue : "accent";
  if (icon.kind === "glyph" && BACKEND_AGENT_GLYPHS.has(icon.glyph)) {
    return { glyph: icon.glyph, hue };
  }
  return { glyph: "sparkles", hue };
}

function serializeAgentModel(model: AgentRecord["model"]) {
  const auto = Boolean(model.auto);
  return {
    auto,
    model_id: auto ? null : model.modelId?.trim() || null,
    depth: model.depth,
    history: model.history,
    temperature: model.temperature,
    top_p: model.topP,
    top_k:
      typeof model.topK === "number" && model.topK >= 1
        ? Math.round(model.topK)
        : 40,
    max_tokens: model.maxTokens,
    seed: model.seed ?? null,
    repetition_penalty:
      typeof model.repetitionPenalty === "number" &&
      model.repetitionPenalty >= 0
        ? model.repetitionPenalty
        : 0.0,
  };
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
      const trimmedInstruction = next.instruction.trim();
      void apiRequest<void>(`/api/v1/agents/${encodedId}`, {
        method: "PATCH",
        body: {
          info: {
            name: next.name.trim() || "Агент",
            description: next.description ?? "",
            category: next.tags[0] ?? null,
            icon: serializeAgentIcon(next.icon),
          },
          ...(trimmedInstruction ? { instruction: trimmedInstruction } : {}),
          model: serializeAgentModel(next.model),
        },
      }).catch(() => {
        showToast("Не удалось сохранить изменения агента на сервере");
      });
    }
    return next;
  }

  function createAgent(agent: AgentRecord): AgentRecord {
    syncAgentAcrossCaches(queryClient, agent);
    showToast(`Агент «${agent.name}» создан`);
    if (isApiEnabled()) {
      const endpoint =
        agent.scope.kind === "local" && isUuid(agent.scope.folderId)
          ? `/api/v1/folders/${encodeURIComponent(agent.scope.folderId)}/agents`
          : "/api/v1/agents";

      void apiRequest<ApiAgentIdResponse>(endpoint, {
        method: "POST",
        body: {
          name: agent.name.trim() || "Новый агент",
          description: agent.description ?? "",
          category: agent.tags[0] ?? null,
          instruction:
            agent.instruction.trim() ||
            "Ты — полезный AI-ассистент. Отвечай структурированно и по делу.",
          icon: serializeAgentIcon(agent.icon),
          model: serializeAgentModel(agent.model),
          source_ids: [...(agent.sourceIds ?? [])].filter(isUuid),
        },
      })
        .then(({ agent_id }) =>
          apiRequest<ApiAgentDto>(
            `/api/v1/agents/${encodeURIComponent(agent_id)}`
          )
        )
        .then((dto) => {
          const serverAgent = mapApiAgent(dto);
          queryClient.setQueryData(agentQueryKeys.detail(agent.id), null);
          queryClient.setQueryData(
            agentQueryKeys.detail(serverAgent.id),
            serverAgent
          );
          if (agent.scope.kind === "local") {
            const targetFolderId = agent.scope.folderId;
            const localServerAgent: AgentRecord =
              serverAgent.scope.kind === "local"
                ? serverAgent
                : {
                    ...serverAgent,
                    scope: { kind: "local", folderId: targetFolderId },
                  };
            queryClient.setQueryData<AgentRecord[]>(
              agentQueryKeys.folderList(targetFolderId),
              (current) =>
                current
                  ? [
                      ...current.filter(
                        (item) =>
                          item.id !== agent.id &&
                          item.id !== localServerAgent.id
                      ),
                      localServerAgent,
                    ]
                  : [localServerAgent]
            );
          } else {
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
          }
          const agentsStore = useManageAgentsStore.getState();
          if (agentsStore.selectedAgentId === agent.id) {
            agentsStore.selectAgent(serverAgent.id);
          }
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
    if (isApiEnabled() && isUuid(agent.id)) {
      const encodedId = encodeURIComponent(agent.id);
      void apiRequest<ApiAgentIdResponse>(
        `/api/v1/agents/${encodedId}/duplicate`,
        { method: "POST" }
      )
        .catch(() =>
          apiRequest<ApiAgentIdResponse>(
            `/api/v1/system-agents/${encodedId}/duplicate`,
            { method: "POST" }
          )
        )
        .then(({ agent_id }) =>
          apiRequest<ApiAgentDto>(
            `/api/v1/agents/${encodeURIComponent(agent_id)}`
          )
        )
        .then((dto) => {
          const serverCopy = mapApiAgent(dto);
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
          showToast("Не удалось дублировать агента на сервере");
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

    const rollbackCache = () => {
      if (previousMy) {
        queryClient.setQueryData(agentQueryKeys.myList(), previousMy);
      }
      for (const [folderId, prev] of previousFolders.entries()) {
        if (prev) {
          queryClient.setQueryData(agentQueryKeys.folderList(folderId), prev);
        }
      }
      queryClient.setQueryData(agentQueryKeys.detail(agent.id), agent);
    };

    if (isApiEnabled() && isUuid(agent.id)) {
      const encodedId = encodeURIComponent(agent.id);
      void apiRequest<void>(`/api/v1/agents/${encodedId}`, {
        method: "DELETE",
      }).catch(() => {
        rollbackCache();
        showToast("Не удалось удалить агента на сервере");
      });

      showToast(`Агент «${agent.name}» удалён`, {
        label: "Отменить",
        onSelect: () => {
          rollbackCache();
          void apiRequest<void>(`/api/v1/agents/${encodedId}/restore`, {
            method: "POST",
          }).catch(() => {
            showToast("Не удалось восстановить агента на сервере");
          });
        },
      });
      return;
    }

    showToast(`Агент «${agent.name}» удалён`, {
      label: "Отменить",
      onSelect: rollbackCache,
    });
  }

  function toggleAgentSource(
    agent: AgentRecord,
    sourceId: string,
    attached: boolean
  ): AgentRecord {
    const existing = agent.sourceIds ?? [];
    const nextSourceIds = attached
      ? Array.from(new Set([...existing, sourceId]))
      : existing.filter((id) => id !== sourceId);
    const updated: AgentRecord = {
      ...agent,
      sourceIds: nextSourceIds,
      updatedAt: getNow(),
    };
    syncAgentAcrossCaches(queryClient, updated);

    if (isApiEnabled() && isUuid(agent.id) && isUuid(sourceId)) {
      void apiRequest<void>(
        `/api/v1/agents/${encodeURIComponent(agent.id)}/sources`,
        {
          method: attached ? "POST" : "DELETE",
          body: { source_ids: [sourceId] },
        }
      ).catch(() => {
        showToast("Не удалось обновить источники агента на сервере");
      });
    }
    return updated;
  }

  async function improveAgentInstruction(agent: AgentRecord): Promise<string> {
    if (isApiEnabled() && isUuid(agent.id)) {
      const result = await apiRequest<ApiImproveInstructionResponse>(
        `/api/v1/agents/${encodeURIComponent(agent.id)}/improve-instruction`,
        {
          method: "POST",
          body: { instruction: agent.instruction },
        }
      );
      return result.instruction;
    }
    return agent.instruction.includes("Ты помогаешь")
      ? agent.instruction.replace("Ты помогаешь", "Ты — помощник")
      : agent.instruction;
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
    if (isApiEnabled() && isUuid(item.id)) {
      void apiRequest<ApiAgentIdResponse>(
        `/api/v1/system-agents/${encodeURIComponent(item.id)}/duplicate`,
        { method: "POST" }
      )
        .then(({ agent_id }) =>
          apiRequest<ApiAgentDto>(
            `/api/v1/agents/${encodeURIComponent(agent_id)}`
          )
        )
        .then((dto) => {
          const serverAgent = mapApiAgent(dto);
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
          showToast("Не удалось скопировать системного агента на сервере");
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
    toggleAgentSource,
    improveAgentInstruction,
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
