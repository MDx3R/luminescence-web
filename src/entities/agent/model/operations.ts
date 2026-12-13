import type {
  AgentMemoryEntry,
  AgentRecord,
  AgentUpdateSelection,
} from "./types";

/**
 * Общий агент из «Моих агентов» открывается в папке только для чтения
 * настроек (кроме локальной памяти этой папки).
 */
export function isAgentReadOnlyInFolder(
  agent: AgentRecord,
  folderId: string
): boolean {
  return (
    agent.scope.kind === "global" &&
    agent.scope.linkedFolderIds.includes(folderId)
  );
}

/** Возвращает записи памяти агента в контексте указанной папки. */
export function getAgentFolderMemory(
  agent: AgentRecord,
  folderId: string
): readonly AgentMemoryEntry[] {
  if (agent.scope.kind === "local" && agent.scope.folderId === folderId) {
    return agent.memory;
  }
  return agent.folderMemory[folderId] ?? [];
}

/** Добавляет запись в локальную память агента внутри папки, не меняя глобальные настройки. */
export function addAgentFolderMemory(
  agent: AgentRecord,
  folderId: string,
  entry: AgentMemoryEntry
): AgentRecord {
  if (agent.scope.kind === "local" && agent.scope.folderId === folderId) {
    return {
      ...agent,
      memory: [...agent.memory, entry],
      updatedAt: entry.createdAt,
    };
  }
  const existing = agent.folderMemory[folderId] ?? [];
  return {
    ...agent,
    folderMemory: {
      ...agent.folderMemory,
      [folderId]: [...existing, entry],
    },
  };
}

/**
 * Переносит локального агента папки в «Мои агенты» (делает его общим),
 * сохраняя привязку к исходной папке.
 */
export function moveToMyAgents(agent: AgentRecord, now: string): AgentRecord {
  if (agent.scope.kind === "global") {
    return agent;
  }
  const sourceFolderId = agent.scope.folderId;
  return {
    ...agent,
    scope: { kind: "global", linkedFolderIds: [sourceFolderId] },
    folderMemory: {
      ...agent.folderMemory,
      [sourceFolderId]: [...agent.memory],
    },
    memory: [],
    updatedAt: now,
  };
}

/**
 * Копирует агента в «Мои агенты» как нового независимого глобального агента.
 * Память новой копии начинается с нуля.
 */
export function copyToMyAgents(
  agent: AgentRecord,
  newId: string,
  now: string
): AgentRecord {
  return {
    ...agent,
    id: newId,
    scope: { kind: "global", linkedFolderIds: [] },
    memory: [],
    folderMemory: {},
    publication: undefined,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Создаёт редактируемую локальную копию общего агента внутри папки,
 * перенося локальную память этой папки.
 */
export function makeLocalCopy(
  agent: AgentRecord,
  folderId: string,
  newId: string,
  now: string
): AgentRecord {
  const inheritedMemory = [...getAgentFolderMemory(agent, folderId)];
  return {
    ...agent,
    id: newId,
    scope: { kind: "local", folderId },
    memory: inheritedMemory,
    folderMemory: {},
    publication: undefined,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Выборочно применяет отмеченные поля обновления из библиотеки.
 * Пользовательская память (`memory`, `folderMemory`) и привязки к папкам (`scope`)
 * никогда не изменяются.
 */
export function applyLibraryUpdate(
  agent: AgentRecord,
  selection: AgentUpdateSelection,
  now: string
): AgentRecord {
  const diff = agent.pendingUpdate;
  if (!diff) {
    return agent;
  }

  let nextKbIds = [...agent.kbIds];
  if (selection.kbIds && diff.kbIds) {
    const removedSet = new Set(diff.kbIds.removed);
    nextKbIds = nextKbIds.filter((id) => !removedSet.has(id));
    for (const addedId of diff.kbIds.added) {
      if (!nextKbIds.includes(addedId)) {
        nextKbIds.push(addedId);
      }
    }
  }

  return {
    ...agent,
    instruction:
      selection.instruction && diff.instruction
        ? diff.instruction.after
        : agent.instruction,
    permissions:
      selection.permissions && diff.permissions
        ? { ...diff.permissions.after }
        : agent.permissions,
    model:
      selection.model && diff.model ? { ...diff.model.after } : agent.model,
    kbIds: nextKbIds,
    description:
      selection.description && diff.description
        ? diff.description.after
        : agent.description,
    pendingUpdate: undefined,
    updatedAt: now,
  };
}

/** Чистое обновление элемента в кеше списка агентов TanStack Query. */
export function updateAgentInList(
  list: readonly AgentRecord[],
  updated: AgentRecord
): AgentRecord[] {
  return list.map((item) => (item.id === updated.id ? updated : item));
}

/** Чистое удаление элемента из кеша списка агентов TanStack Query. */
export function removeAgentFromList(
  list: readonly AgentRecord[],
  agentId: string
): AgentRecord[] {
  return list.filter((item) => item.id !== agentId);
}
