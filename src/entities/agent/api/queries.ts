import { queryOptions } from "@tanstack/react-query";

import type {
  AgentRecord,
  LibraryAgentItem,
} from "@/entities/agent/model/types";
import { respond } from "@/shared/api/respond";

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

/** Список глобальных агентов пользователя («Мои агенты»). */
export function myAgentsQueryOptions() {
  return queryOptions<AgentRecord[]>({
    queryKey: agentQueryKeys.myList(),
    queryFn: () => respond(createMockMyAgents()),
  });
}

/** Список агентов конкретной папки (локальные + подключённые «Общие»). */
export function folderAgentsQueryOptions(folderId: string) {
  return queryOptions<AgentRecord[]>({
    queryKey: agentQueryKeys.folderList(folderId),
    queryFn: () => {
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
    },
  });
}

/** Детальная карточка агента по идентификатору. */
export function agentDetailQueryOptions(agentId: string) {
  return queryOptions<AgentRecord | null>({
    queryKey: agentQueryKeys.detail(agentId),
    queryFn: () => {
      const all = [...createMockMyAgents(), ...createMockFolderLocalAgents()];
      return respond(all.find((agent) => agent.id === agentId) ?? null);
    },
  });
}

/** Каталог опубликованных агентов в библиотеке. */
export function libraryAgentsQueryOptions() {
  return queryOptions<LibraryAgentItem[]>({
    queryKey: agentQueryKeys.library(),
    queryFn: () => respond(createMockLibraryAgents()),
  });
}
