"use client";

import { Popover } from "@base-ui/react/popover";
import { useState, type ReactNode } from "react";

import type { AgentRecord } from "@/entities/agent";
import { agentHueToTileTone } from "@/entities/agent";
import { SourcePicker, type Source } from "@/entities/source";
import { AgentPicker } from "@/features/send-message";
import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { Island, IslandChip, IslandDivider } from "@/shared/ui/island";
import { Tile, type TileTone } from "@/shared/ui/tile";

function formatSourcesCount(count: number): string {
  if (count === 0) return "Без источников";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} источник`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} источника`;
  }
  return `${count} источников`;
}

function sourceTileTone(source: Source): TileTone {
  const ext = (source.ext ?? "").toUpperCase();
  if (ext === "PDF") return "pdf";
  if (ext === "DOC" || ext === "DOCX") return "doc";
  if (ext === "CSV" || ext === "XLS" || ext === "XLSX") return "csv";
  if (ext === "WEB" || source.kind === "link") return "info";
  return "folder";
}

function getAgentTileMeta(agent?: AgentRecord): {
  tone: TileTone;
  glyph?: IconName;
  initial: string;
} {
  if (!agent) {
    return { tone: "accent", glyph: "graduation-cap", initial: "Н" };
  }
  const tone =
    agent.icon.kind === "photo" ? "accent" : agentHueToTileTone(agent.icon.hue);
  const glyph = agent.icon.kind === "glyph" ? agent.icon.glyph : undefined;
  return {
    tone,
    glyph,
    initial: agent.name.slice(0, 1).toUpperCase() || "А",
  };
}

export interface FolderStatusIslandProps {
  folderName: string;
  folderDocsCount?: number;
  kbNames?: readonly string[];
  allSources?: readonly Source[];
  selectedSourceIds?: readonly string[];
  onToggleSource?: (sourceId: string) => void;
  folderAgents?: readonly AgentRecord[];
  orchestrator?: AgentRecord;
  onSelectOrchestrator?: (agentId: string) => void;
  onOpenMyAgents?: () => void;
  /** Слот кнопки действий и экспорта (`⋮`) в правом конце островка. */
  exportSlot?: ReactNode;
  onOpenFolder?: () => void;
  onOpenFolderSettings?: () => void;
  className?: string;
}

/**
 * Нижний островок контекста папки в редакторе (`MvpWorkspace.dc.html`):
 * плитка папки (переход в обзор), плоский `SourcePicker`, `AgentPicker` оркестратора
 * и меню действий/экспорта `⋮`.
 */
export function FolderStatusIsland({
  folderName,
  folderDocsCount = 2,
  allSources = [],
  selectedSourceIds,
  onToggleSource,
  folderAgents = [],
  orchestrator,
  onSelectOrchestrator,
  onOpenMyAgents,
  exportSlot,
  onOpenFolder,
  onOpenFolderSettings,
  className,
}: FolderStatusIslandProps) {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [sourceQuery, setSourceQuery] = useState("");
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentQuery, setAgentQuery] = useState("");

  const folderInitial = folderName.trim().slice(0, 1).toUpperCase() || "П";
  const orchestratorName = orchestrator?.name ?? "Научный руководитель";
  const orchMeta = getAgentTileMeta(orchestrator);

  const activeSourceCount =
    selectedSourceIds !== undefined ? selectedSourceIds.length : 3;
  const sourcesLabel = formatSourcesCount(activeSourceCount);

  const normalizedSourceQuery = sourceQuery.trim().toLowerCase();
  const filteredSources = normalizedSourceQuery
    ? allSources.filter((src) =>
        src.name.toLowerCase().includes(normalizedSourceQuery)
      )
    : allSources;

  const normalizedAgentQuery = agentQuery.trim().toLowerCase();
  const filteredAgents = normalizedAgentQuery
    ? folderAgents.filter((agent) =>
        `${agent.name} ${agent.description}`
          .toLowerCase()
          .includes(normalizedAgentQuery)
      )
    : folderAgents;

  const canPickSources = Boolean(onToggleSource && allSources.length > 0);
  const canPickAgent = Boolean(onSelectOrchestrator && folderAgents.length > 0);

  return (
    <Island
      aria-label={`Контекст папки «${folderName}»`}
      className={cn(
        "max-md:justify-center max-md:rounded-lg max-md:px-[var(--space-1-5)]",
        className
      )}
    >
      <IslandChip tile strong onClick={onOpenFolder ?? onOpenFolderSettings}>
        <Tile size="xs" tone="accent" aria-hidden="true">
          {folderInitial}
        </Tile>
        <span>{folderName}</span>
      </IslandChip>

      <IslandDivider />

      {canPickSources ? (
        <Popover.Root
          open={sourcesOpen}
          onOpenChange={(nextOpen) => {
            setSourcesOpen(nextOpen);
            if (!nextOpen) setSourceQuery("");
          }}
        >
          <Popover.Trigger
            render={
              <IslandChip
                active={sourcesOpen}
                aria-label={`Источники папки: ${sourcesLabel}`}
              >
                <Icon
                  name="sources"
                  size="md"
                  className="shrink-0"
                  aria-hidden
                />
                <span className="max-w-[calc(var(--space-12)*3)] truncate">
                  {sourcesLabel}
                </span>
              </IslandChip>
            }
          />
          <Popover.Portal>
            <Popover.Positioner side="top" align="center" sideOffset={8}>
              <Popover.Popup className="ds-pop-up z-40 outline-none">
                <SourcePicker
                  ariaLabel="Источники папки"
                  query={sourceQuery}
                  onQueryChange={setSourceQuery}
                  searchPlaceholder="Найти источник…"
                  lockedRows={[
                    {
                      tile: <Tile size="md" tone="accent" icon="folder" />,
                      title: "Документы папки",
                      sub: `${folderDocsCount} документа`,
                    },
                  ]}
                  sections={[
                    {
                      title: "Источники",
                      items: filteredSources.map((src) => ({
                        id: src.id,
                        name: src.name,
                        checked: Boolean(selectedSourceIds?.includes(src.id)),
                        tile: (
                          <Tile size="md" ext tone={sourceTileTone(src)}>
                            {src.ext ?? "TXT"}
                          </Tile>
                        ),
                        onToggle: () => onToggleSource?.(src.id),
                      })),
                    },
                  ]}
                  emptyText="Источники не найдены"
                  footerNote={sourcesLabel}
                  onDone={() => {
                    setSourcesOpen(false);
                    setSourceQuery("");
                  }}
                />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      ) : (
        <IslandChip onClick={onOpenFolderSettings}>
          <Icon name="sources" size="md" className="shrink-0" aria-hidden />
          <span className="max-w-[calc(var(--space-12)*3)] truncate">
            {sourcesLabel}
          </span>
        </IslandChip>
      )}

      {canPickAgent ? (
        <Popover.Root
          open={agentOpen}
          onOpenChange={(nextOpen) => {
            setAgentOpen(nextOpen);
            if (!nextOpen) setAgentQuery("");
          }}
        >
          <Popover.Trigger
            render={
              <IslandChip
                tile
                active={agentOpen}
                aria-label={`Оркестратор папки: ${orchestratorName}`}
              >
                <Tile
                  size="xs"
                  tone={orchMeta.tone}
                  icon={orchMeta.glyph}
                  aria-hidden="true"
                >
                  {!orchMeta.glyph ? orchMeta.initial : undefined}
                </Tile>
                <span className="max-w-[calc(var(--space-12)*3)] truncate">
                  {orchestratorName}
                </span>
              </IslandChip>
            }
          />
          <Popover.Portal>
            <Popover.Positioner side="top" align="end" sideOffset={8}>
              <Popover.Popup className="ds-pop-up z-40 outline-none">
                <AgentPicker
                  wide
                  scrollable
                  ariaLabel="Оркестратор папки"
                  query={agentQuery}
                  onQueryChange={setAgentQuery}
                  searchPlaceholder="Найти агента"
                  emptyText="Ничего не нашлось"
                  groups={[
                    {
                      title: "Агенты папки",
                      items: filteredAgents.map((agent) => {
                        const meta = getAgentTileMeta(agent);
                        return {
                          id: agent.id,
                          tile: (
                            <Tile
                              size="md"
                              tone={meta.tone}
                              icon={meta.glyph}
                              aria-hidden="true"
                            >
                              {!meta.glyph ? meta.initial : undefined}
                            </Tile>
                          ),
                          name: agent.name,
                          sub: agent.description,
                          selected: agent.id === orchestrator?.id,
                          onSelect: () => {
                            onSelectOrchestrator?.(agent.id);
                            setAgentOpen(false);
                            setAgentQuery("");
                          },
                        };
                      }),
                    },
                  ]}
                  footerActions={
                    onOpenMyAgents
                      ? [
                          {
                            icon: "agents",
                            label: "Мои агенты",
                            onClick: () => {
                              setAgentOpen(false);
                              setAgentQuery("");
                              onOpenMyAgents();
                            },
                          },
                        ]
                      : undefined
                  }
                />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      ) : (
        <IslandChip tile onClick={onOpenFolderSettings}>
          <Tile
            size="xs"
            tone={orchMeta.tone}
            icon={orchMeta.glyph}
            aria-hidden="true"
          >
            {!orchMeta.glyph ? orchMeta.initial : undefined}
          </Tile>
          <span className="max-w-[calc(var(--space-12)*3)] truncate">
            {orchestratorName}
          </span>
        </IslandChip>
      )}

      {exportSlot}
    </Island>
  );
}
