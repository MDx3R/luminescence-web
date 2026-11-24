"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

import { copyName } from "@/features/agents/catalog";
import {
  type Agent,
  type FolderPlacement,
  folderPlacement,
} from "@/features/agents/model";
import { agentQueries } from "@/features/agents/queries";
import { isLibraryPath, routes } from "@/lib/routes";
import { useAgentUiStore } from "@/stores/agent-ui";
import { useToastStore } from "@/stores/toast";

export { agentQueries };

function newId(): string {
  return `agent-${Math.random().toString(36).slice(2, 8)}`;
}

/** Правки агентов живут в кэше запроса: сайдбар и экран видят их сразу. */
export function useAgentCommands() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);
  const selectMine = useAgentUiStore((state) => state.selectMine);
  const openFolderAgent = useAgentUiStore((state) => state.openFolderAgent);
  const closeFolderAgent = useAgentUiStore((state) => state.closeFolderAgent);
  const router = useRouter();
  const pathname = usePathname();
  const key = agentQueries.list().queryKey;

  const commit = useCallback(
    (recipe: (agents: Agent[]) => Agent[]) => {
      const previous = queryClient.getQueryData<Agent[]>(key);
      queryClient.setQueryData<Agent[]>(key, (agents) =>
        agents ? recipe(agents) : agents
      );
      return () => queryClient.setQueryData(key, previous);
    },
    [key, queryClient]
  );

  const replace = useCallback(
    (agent: Agent) => {
      commit((agents) =>
        agents.map((item) => (item.id === agent.id ? agent : item))
      );
    },
    [commit]
  );

  const duplicate = useCallback(
    (agent: Agent, folderId?: string) => {
      const agents = queryClient.getQueryData<Agent[]>(key) ?? [];
      const name = copyName(
        agent.name,
        agents.map((item) => item.name)
      );
      const id = newId();
      const copy: Agent = {
        ...agent,
        id,
        name,
        version: 1,
        publication: null,
        libVersion: undefined,
        origin: "own",
        author: undefined,
        from: `Копия «${agent.name}»`,
        inMine: folderId ? false : agent.inMine,
        folderIds: folderId ? [folderId] : agent.inMine ? [] : agent.folderIds,
        placements: folderId
          ? [{ folderId, role: "Агент папки", memories: [] }]
          : [],
      };
      commit((list) => {
        const index = list.findIndex((item) => item.id === agent.id);
        if (index === -1) return [...list, copy];
        return [...list.slice(0, index + 1), copy, ...list.slice(index + 1)];
      });
      showToast(
        agent.origin === "library"
          ? "Создана копия · теперь её можно публиковать"
          : "Создана копия · память не копируется"
      );
      if (folderId) openFolderAgent(folderId, id);
      else {
        selectMine(id);
        router.push(routes.agents);
      }
    },
    [commit, key, openFolderAgent, queryClient, router, selectMine, showToast]
  );

  const saveToMine = useCallback(
    (agent: Agent) => {
      if (agent.inMine) {
        selectMine(agent.id);
        closeFolderAgent();
        router.push(routes.agents);
        return;
      }
      const undo = commit((agents) =>
        agents.map((item) =>
          item.id === agent.id ? { ...item, inMine: true } : item
        )
      );
      showToast(`«${agent.name}» в Моих агентах`, {
        label: "Отменить",
        onSelect: undo,
      });
    },
    [closeFolderAgent, commit, router, selectMine, showToast]
  );

  const removeFromMine = useCallback(
    (agent: Agent) => {
      const undo = commit((agents) =>
        agent.folderIds.length === 0
          ? agents.filter((item) => item.id !== agent.id)
          : agents.map((item) =>
              item.id === agent.id ? { ...item, inMine: false } : item
            )
      );
      showToast(`«${agent.name}» убран из Моих агентов`, {
        label: "Отменить",
        onSelect: undo,
      });
    },
    [commit, showToast]
  );

  const deleteFromFolder = useCallback(
    (agent: Agent, folderId: string) => {
      const undo = commit((agents) =>
        agents.flatMap((item) => {
          if (item.id !== agent.id) return [item];
          const next = detachFolder(item, folderId);
          return next.inMine || next.folderIds.length > 0 ? [next] : [];
        })
      );
      closeFolderAgent();
      showToast(`Агент «${agent.name}» удалён`, {
        label: "Отменить",
        onSelect: undo,
      });
    },
    [closeFolderAgent, commit, showToast]
  );

  const rename = useCallback(
    (agent: Agent, name: string) => {
      const trimmed = name.trim();
      if (!trimmed || trimmed === agent.name) return;
      commit((agents) =>
        agents.map((item) =>
          item.id === agent.id ? { ...item, name: trimmed } : item
        )
      );
    },
    [commit]
  );

  const addToFolder = useCallback(
    (agent: Agent, folderId: string) => {
      if (agent.folderIds.includes(folderId)) return;
      commit((agents) =>
        agents.map((item) =>
          item.id === agent.id ? attachFolder(item, folderId) : item
        )
      );
      showToast(`«${agent.name}» добавлен в папку`);
    },
    [commit, showToast]
  );

  const removePlacement = useCallback(
    (agent: Agent, folderId: string) => {
      commit((agents) =>
        agents.map((item) =>
          item.id === agent.id ? detachFolder(item, folderId) : item
        )
      );
    },
    [commit]
  );

  const remember = useCallback(
    (agent: Agent, folderId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const item = {
        id: newId(),
        text: trimmed,
        source: "добавлено вручную · сегодня",
      };
      commit((agents) =>
        agents.map((candidate) =>
          candidate.id === agent.id
            ? addMemory(candidate, folderId, item)
            : candidate
        )
      );
    },
    [commit]
  );

  const forget = useCallback(
    (agent: Agent, folderId: string, memoryId: string) => {
      commit((agents) =>
        agents.map((candidate) =>
          candidate.id === agent.id
            ? dropMemory(candidate, folderId, memoryId)
            : candidate
        )
      );
    },
    [commit]
  );

  const clearMemory = useCallback(
    (agent: Agent, folderId: string) => {
      const undo = commit((agents) =>
        agents.map((candidate) =>
          candidate.id === agent.id
            ? clearFolderMemory(candidate, folderId)
            : candidate
        )
      );
      showToast("Память очищена", { label: "Отменить", onSelect: undo });
    },
    [commit, showToast]
  );

  const add = useCallback(
    (agent: Agent) => {
      commit((agents) => [...agents, agent]);
      showToast(`Агент «${agent.name}» создан`);
      if (isLibraryPath(pathname)) return;
      if (agent.folderIds[0]) openFolderAgent(agent.folderIds[0], agent.id);
      else {
        selectMine(agent.id);
        router.push(routes.agents);
      }
    },
    [commit, openFolderAgent, pathname, router, selectMine, showToast]
  );

  const newChat = useCallback(
    (agent: Agent, place: "mine" | "folder" = "mine") => {
      showToast(
        place === "folder"
          ? `Новый чат с «${agent.name}»`
          : `Новый чат с «${agent.name}» · без папки`
      );
    },
    [showToast]
  );

  return {
    replace,
    duplicate,
    saveToMine,
    removeFromMine,
    deleteFromFolder,
    rename,
    addToFolder,
    removePlacement,
    remember,
    forget,
    clearMemory,
    add,
    newChat,
  };
}

function attachFolder(agent: Agent, folderId: string): Agent {
  const placement: FolderPlacement = folderPlacement(agent, folderId) ?? {
    folderId,
    role: "Агент папки",
    memories: [],
  };
  return {
    ...agent,
    folderIds: agent.folderIds.includes(folderId)
      ? agent.folderIds
      : [...agent.folderIds, folderId],
    placements: agent.placements.some((item) => item.folderId === folderId)
      ? agent.placements
      : [...agent.placements, placement],
  };
}

function detachFolder(agent: Agent, folderId: string): Agent {
  return {
    ...agent,
    folderIds: agent.folderIds.filter((id) => id !== folderId),
    placements: agent.placements.filter((item) => item.folderId !== folderId),
  };
}

function addMemory(
  agent: Agent,
  folderId: string,
  item: FolderPlacement["memories"][number]
): Agent {
  const placements = agent.placements.some(
    (placement) => placement.folderId === folderId
  )
    ? agent.placements
    : [...agent.placements, { folderId, role: "Агент папки", memories: [] }];
  return {
    ...agent,
    placements: placements.map((placement) =>
      placement.folderId === folderId
        ? { ...placement, memories: [...placement.memories, item] }
        : placement
    ),
  };
}

function dropMemory(agent: Agent, folderId: string, memoryId: string): Agent {
  return {
    ...agent,
    placements: agent.placements.map((placement) =>
      placement.folderId === folderId
        ? {
            ...placement,
            memories: placement.memories.filter(
              (memory) => memory.id !== memoryId
            ),
          }
        : placement
    ),
  };
}

function clearFolderMemory(agent: Agent, folderId: string): Agent {
  return {
    ...agent,
    placements: agent.placements.map((placement) =>
      placement.folderId === folderId
        ? { ...placement, memories: [] }
        : placement
    ),
  };
}
