import { queryOptions } from "@tanstack/react-query";

import type {
  AgentRecord,
  LibraryAgentItem,
} from "@/entities/agent/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { hasSessionToken } from "@/shared/api/token-storage";

import {
  mapLuminaryAssistant,
  mapLuminaryPublicAssistant,
  type LuminaryAssistantDetailDto,
  type LuminaryAssistantSummaryDto,
} from "./mappers";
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

async function fetchUserAssistantsWithDetails(
  linkedFolderId?: string
): Promise<AgentRecord[]> {
  if (!hasSessionToken()) return [];
  const summaries = await apiRequest<LuminaryAssistantSummaryDto[]>(
    "/api/v1/assistants/"
  );
  const details = await Promise.all(
    summaries.map(async (summary) => {
      try {
        return await apiRequest<LuminaryAssistantDetailDto>(
          `/api/v1/assistants/${encodeURIComponent(summary.id)}`
        );
      } catch {
        return summary;
      }
    })
  );
  const linked = linkedFolderId ? [linkedFolderId] : [];
  return details.map((item) => mapLuminaryAssistant(item, linked));
}

/** Список глобальных агентов пользователя (`GET /api/v1/assistants/`). */
export function myAgentsQueryOptions() {
  return queryOptions<AgentRecord[]>({
    queryKey: agentQueryKeys.myList(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(createMockMyAgents());
      }
      return fetchUserAssistantsWithDetails();
    },
  });
}

/** Список агентов конкретной папки (в Luminary все личные ассистенты доступны в папке). */
export function folderAgentsQueryOptions(folderId: string) {
  return queryOptions<AgentRecord[]>({
    queryKey: agentQueryKeys.folderList(folderId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const local = createMockFolderLocalAgents().filter(
          (agent) =>
            agent.scope.kind === "local" && agent.scope.folderId === folderId
        );
        const shared = createMockMyAgents().filter(
          (agent) =>
            agent.scope.kind === "global" &&
            agent.scope.linkedFolderIds.includes(folderId)
        );
        return respond([...local, ...shared]);
      }
      return fetchUserAssistantsWithDetails(folderId);
    },
  });
}

/** Детальная карточка агента по идентификатору (`GET /api/v1/assistants/{assistant_id}`). */
export function agentDetailQueryOptions(agentId: string) {
  return queryOptions<AgentRecord | null>({
    queryKey: agentQueryKeys.detail(agentId),
    queryFn: async () => {
      if (!isApiEnabled()) {
        const all = [...createMockMyAgents(), ...createMockFolderLocalAgents()];
        return respond(all.find((agent) => agent.id === agentId) ?? null);
      }
      if (!hasSessionToken()) return null;
      try {
        const dto = await apiRequest<LuminaryAssistantDetailDto>(
          `/api/v1/assistants/${encodeURIComponent(agentId)}`
        );
        return mapLuminaryAssistant(dto);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
  });
}

/** Каталог опубликованных агентов (`GET /api/v1/assistants/public`). */
export function libraryAgentsQueryOptions() {
  return queryOptions<LibraryAgentItem[]>({
    queryKey: agentQueryKeys.library(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond(createMockLibraryAgents());
      }
      const list = await apiRequest<LuminaryAssistantSummaryDto[]>(
        "/api/v1/assistants/public?offset=0&limit=50"
      );
      return list.map(mapLuminaryPublicAssistant);
    },
  });
}
