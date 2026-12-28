import { queryOptions } from "@tanstack/react-query";

import type {
  AgentRecord,
  LibraryAgentItem,
} from "@/entities/agent/model/types";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";

import { mapApiAgent, mapApiSystemAgent, type ApiAgentDto } from "./mappers";
import {
  createMockFolderLocalAgents,
  createMockLibraryAgents,
  createMockMyAgents,
} from "./mocks/agents";

export const agentQueryKeys = {
  all: ["agents"] as const,
  myList: () => [...agentQueryKeys.all, "my"] as const,
  folderList: (folderId: string) =>
    [...agentQueryKeys.all, "folder", folderId] as const,
  detail: (agentId: string) =>
    [...agentQueryKeys.all, "detail", agentId] as const,
  library: () => [...agentQueryKeys.all, "library"] as const,
};

async function fetchAllAvailableAgents(): Promise<AgentRecord[]> {
  const [personalDtos, systemDtos] = await Promise.all([
    apiRequest<ApiAgentDto[]>("/api/v1/agents"),
    apiRequest<ApiAgentDto[]>("/api/v1/system-agents").catch(() => []),
  ]);
  const personal = personalDtos.map(mapApiAgent);
  const seen = new Set(personal.map((item) => item.id));
  const system = systemDtos
    .map(mapApiAgent)
    .filter((item) => !seen.has(item.id));
  return [...personal, ...system];
}

/** Список агентов пользователя (`GET /api/v1/agents` + сидируемые системные агенты). */
export function myAgentsQueryOptions() {
  return queryOptions<AgentRecord[]>({
    queryKey: agentQueryKeys.myList(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(createMockMyAgents());
      }
      return fetchAllAvailableAgents();
    },
  });
}

/** Агенты конкретной папки (`GET /api/v1/agents`, привязанные к `folderId`, с fallback на общие). */
export function folderAgentsQueryOptions(folderId: string) {
  return queryOptions<AgentRecord[]>({
    queryKey: agentQueryKeys.folderList(folderId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const my = createMockMyAgents().filter(
          (agent) =>
            agent.scope.kind === "global" &&
            agent.scope.linkedFolderIds.includes(folderId)
        );
        const local = createMockFolderLocalAgents().filter(
          (agent) =>
            agent.scope.kind === "local" && agent.scope.folderId === folderId
        );
        return respond([...my, ...local]);
      }
      const all = await fetchAllAvailableAgents();
      const linked = all.filter((agent) =>
        agent.scope.kind === "local"
          ? agent.scope.folderId === folderId
          : agent.scope.linkedFolderIds.includes(folderId)
      );
      return linked.length > 0 ? linked : all;
    },
  });
}

/** Карточка конкретного агента (`GET /api/v1/agents/{agent_id}` с fallback на системного). */
export function agentDetailQueryOptions(agentId: string) {
  return queryOptions<AgentRecord | null>({
    queryKey: agentQueryKeys.detail(agentId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const all = [...createMockMyAgents(), ...createMockFolderLocalAgents()];
        return respond(all.find((agent) => agent.id === agentId) ?? null);
      }
      if (!isUuid(agentId)) return null;
      const encodedId = encodeURIComponent(agentId);
      try {
        const dto = await apiRequest<ApiAgentDto>(
          `/api/v1/agents/${encodedId}`
        );
        return mapApiAgent(dto);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          try {
            const sysDto = await apiRequest<ApiAgentDto>(
              `/api/v1/system-agents/${encodedId}`
            );
            return mapApiAgent(sysDto);
          } catch (sysError) {
            if (sysError instanceof ApiError && sysError.status === 404) {
              return null;
            }
            throw sysError;
          }
        }
        throw error;
      }
    },
  });
}

/** Системные агенты (`GET /api/v1/system-agents`). */
export function libraryAgentsQueryOptions() {
  return queryOptions<LibraryAgentItem[]>({
    queryKey: agentQueryKeys.library(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(createMockLibraryAgents());
      }
      const list = await apiRequest<ApiAgentDto[]>("/api/v1/system-agents");
      return list.map(mapApiSystemAgent);
    },
  });
}
