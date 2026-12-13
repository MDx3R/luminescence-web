"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import {
  addAgentFolderMemory,
  agentHueToTileTone,
  agentQueryKeys,
  type AgentRecord,
  describeEnabledPermissions,
  getAgentFolderMemory,
  isAgentReadOnlyInFolder,
  makeLocalCopy,
  updateAgentInList,
} from "@/entities/agent";
import type { KnowledgeBase } from "@/entities/source";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { PanelBody, PanelKnowledge } from "@/shared/ui/panel";
import { TextInput } from "@/shared/ui/text-input";
import { Tile } from "@/shared/ui/tile";
import { useDocumentWorkspaceStore } from "@/widgets/document-workspace/model/store";

export interface PanelAgentsTabProps {
  folderId: string;
  agents: readonly AgentRecord[];
  attachedKbs: readonly KnowledgeBase[];
}

/**
 * Вкладка «Агенты папки» (`Agents.dc.html`):
 * - локальные агенты папки и подключённые общие агенты (подзаголовок «Общий»);
 * - для общих агентов настройки read-only + «Редактировать глобально» и «Сделать локальную копию»;
 * - редактируемая локальная память агента для этой папки;
 * - подключённые базы знаний и закреплённая строка «Документы папки» с замком.
 */
export function PanelAgentsTab({
  folderId,
  agents,
  attachedKbs,
}: PanelAgentsTabProps) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const selectedAgentId = useDocumentWorkspaceStore(
    (state) => state.selectedAgentId
  );
  const setSelectedAgentId = useDocumentWorkspaceStore(
    (state) => state.setSelectedAgentId
  );
  const memoryDraft = useDocumentWorkspaceStore((state) => state.memoryDraft);
  const setMemoryDraft = useDocumentWorkspaceStore(
    (state) => state.setMemoryDraft
  );

  const activeAgent =
    agents.find((agent) => agent.id === selectedAgentId) ?? agents[0];

  const handleMakeLocalCopy = (agent: AgentRecord) => {
    const now = getNow();
    const copyId = `${agent.id}-local-${agents.length + 1}`;
    const localCopy = makeLocalCopy(agent, folderId, copyId, now);

    queryClient.setQueryData<AgentRecord[]>(
      agentQueryKeys.folderList(folderId),
      (prev) => (prev ? [...prev, localCopy] : [localCopy])
    );
    setSelectedAgentId(localCopy.id);
    showToast(`Создана локальная копия «${localCopy.name}»`);
  };

  const handleAddMemory = (agent: AgentRecord) => {
    const trimmed = memoryDraft.trim();
    if (!trimmed) return;
    const now = getNow();
    const existing = getAgentFolderMemory(agent, folderId);
    const updated = addAgentFolderMemory(agent, folderId, {
      id: `mem-${folderId}-${existing.length + 1}`,
      text: trimmed,
      createdAt: now,
    });

    queryClient.setQueryData<AgentRecord[]>(
      agentQueryKeys.folderList(folderId),
      (prev) => (prev ? updateAgentInList(prev, updated) : prev)
    );
    queryClient.setQueryData<AgentRecord | null>(
      agentQueryKeys.detail(agent.id),
      updated
    );
    setMemoryDraft("");
    showToast("Запись добавлена в память папки");
  };

  const handleRemoveMemory = (agent: AgentRecord, memoryId: string) => {
    const updated: AgentRecord =
      agent.scope.kind === "local" && agent.scope.folderId === folderId
        ? {
            ...agent,
            memory: agent.memory.filter((entry) => entry.id !== memoryId),
          }
        : {
            ...agent,
            folderMemory: {
              ...agent.folderMemory,
              [folderId]: (agent.folderMemory[folderId] ?? []).filter(
                (entry) => entry.id !== memoryId
              ),
            },
          };

    queryClient.setQueryData<AgentRecord[]>(
      agentQueryKeys.folderList(folderId),
      (prev) => (prev ? updateAgentInList(prev, updated) : prev)
    );
    queryClient.setQueryData<AgentRecord | null>(
      agentQueryKeys.detail(agent.id),
      updated
    );
  };

  const activeIsReadOnly = activeAgent
    ? isAgentReadOnlyInFolder(activeAgent, folderId)
    : false;
  const activeMemory = activeAgent
    ? getAgentFolderMemory(activeAgent, folderId)
    : [];

  return (
    <PanelBody>
      {/* Список агентов папки */}
      <section className="flex flex-col gap-[var(--space-2)]">
        <span className="text-[length:var(--text-base)] font-medium text-ink">
          Агенты папки
        </span>
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          {agents.length === 0 ? (
            <div className="px-[var(--space-3)] py-[var(--space-3)] text-ui-row text-subtle">
              В этой папке пока нет агентов
            </div>
          ) : (
            agents.map((agent, idx) => {
              const isShared = isAgentReadOnlyInFolder(agent, folderId);
              const isSelected = activeAgent?.id === agent.id;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={cn(
                    "box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] border-0 bg-transparent px-[var(--space-3)] py-[var(--space-2)] text-left font-sans hover:bg-hover",
                    idx > 0 && "border-t border-fill",
                    isSelected && "bg-selected hover:bg-selected"
                  )}
                >
                  <Tile
                    size="md"
                    tone={
                      agent.icon.kind === "photo"
                        ? "accent"
                        : agentHueToTileTone(agent.icon.hue)
                    }
                  >
                    {agent.name.slice(0, 1).toUpperCase()}
                  </Tile>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-ui-row font-medium text-ink">
                      {agent.name}
                    </span>
                    <span className="truncate text-[length:var(--text-xs)] text-subtle">
                      {isShared ? "Общий" : "Агент папки"}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Карточка выбранного агента */}
      {activeAgent ? (
        <section className="flex flex-col gap-[var(--space-3)]">
          <div className="overflow-hidden rounded-lg border border-line bg-surface p-[var(--space-3)]">
            <div className="flex items-start justify-between gap-[var(--space-2)]">
              <div className="min-w-0 flex-1">
                <div className="truncate text-ui-title text-ink">
                  {activeAgent.name}
                </div>
                <div className="mt-[var(--space-0-5)] text-[length:var(--text-xs)] text-subtle">
                  {activeIsReadOnly
                    ? "Общий агент · настройки только для чтения в папке"
                    : "Локальный агент папки"}
                </div>
              </div>
            </div>

            {activeAgent.description ? (
              <p className="mt-[var(--space-2-5)] mb-0 text-ui-row text-muted">
                {activeAgent.description}
              </p>
            ) : null}

            <div className="mt-[var(--space-3)] rounded-md border border-fill bg-bg p-[var(--space-2-5)]">
              <div className="mb-[var(--space-1)] text-[length:var(--text-xs)] font-medium text-subtle">
                Инструкция
              </div>
              <p className="m-0 line-clamp-4 text-[length:var(--text-xs)] leading-[var(--leading-relaxed)] text-ink">
                {activeAgent.instruction}
              </p>
            </div>

            <div className="mt-[var(--space-2-5)] text-[length:var(--text-xs)] text-subtle">
              {`Разрешения: ${describeEnabledPermissions(activeAgent.permissions)}`}
            </div>

            {activeIsReadOnly ? (
              <div className="mt-[var(--space-3)] flex flex-wrap items-center gap-[var(--space-2)] border-t border-fill pt-[var(--space-3)]">
                <Link
                  href={routes.agents}
                  className="inline-flex h-[var(--control-sm)] items-center gap-[var(--space-1-5)] rounded-sm border border-line-control bg-surface px-[var(--space-2-5)] text-[length:var(--text-xs)] font-medium text-ink no-underline hover:bg-hover"
                >
                  <Icon name="arrow-up-right" size="sm" />
                  <span>Редактировать глобально</span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleMakeLocalCopy(activeAgent)}
                >
                  <Icon name="copy" size="sm" />
                  Сделать локальную копию
                </Button>
              </div>
            ) : null}
          </div>

          {/* Локальная память агента в этой папке */}
          <div className="flex flex-col gap-[var(--space-2)]">
            <span className="text-[length:var(--text-base)] font-medium text-ink">
              Память в этой папке
            </span>
            <div className="overflow-hidden rounded-lg border border-line bg-surface">
              {activeMemory.length === 0 ? (
                <div className="px-[var(--space-3)] py-[var(--space-2-5)] text-[length:var(--text-xs)] text-subtle">
                  Пока нет локальных заметок памяти для этой папки
                </div>
              ) : (
                activeMemory.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={cn(
                      "flex items-start gap-[var(--space-2)] px-[var(--space-3)] py-[var(--space-2-5)]",
                      idx > 0 && "border-t border-fill"
                    )}
                  >
                    <span className="min-w-0 flex-1 text-ui-row text-ink">
                      {entry.text}
                    </span>
                    <IconButton
                      size="sm"
                      label="Удалить запись памяти"
                      tooltip={false}
                      onClick={() => handleRemoveMemory(activeAgent, entry.id)}
                    >
                      <Icon name="close" size="sm" />
                    </IconButton>
                  </div>
                ))
              )}

              <div className="flex items-center gap-[var(--space-2)] border-t border-fill px-[var(--space-3)] py-[var(--space-2)]">
                <TextInput
                  value={memoryDraft}
                  onChange={(event) => setMemoryDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddMemory(activeAgent);
                    }
                  }}
                  placeholder="Добавить правило или факт для папки…"
                  aria-label="Новая запись в память агента"
                  className="min-w-0 flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!memoryDraft.trim()}
                  onClick={() => handleAddMemory(activeAgent)}
                >
                  Добавить
                </Button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Базы знаний + закреплённые Документы папки */}
      <PanelKnowledge
        title="Знания папки"
        folderDocs
        sources={attachedKbs.map((kb) => ({
          isBase: true,
          label: kb.name,
        }))}
      />
    </PanelBody>
  );
}
