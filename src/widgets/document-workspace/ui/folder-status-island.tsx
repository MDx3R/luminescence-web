"use client";

import type { ReactNode } from "react";

import type { AgentRecord } from "@/entities/agent";
import { agentHueToTileTone } from "@/entities/agent";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import {
  Island,
  IslandChip,
  IslandDivider,
  IslandScope,
} from "@/shared/ui/island";
import { Tile } from "@/shared/ui/tile";

export interface FolderStatusIslandProps {
  folderName: string;
  kbNames: readonly string[];
  orchestrator?: AgentRecord;
  /** Слот кнопки экспорта (`⋮`) в правом конце островка. */
  exportSlot?: ReactNode;
  onOpenFolderSettings?: () => void;
  className?: string;
}

/**
 * Нижний островок контекста папки в редакторе (`ChatPanel.dc.html`):
 * плитка папки, подключённые базы знаний, оркестратор папки и меню экспорта `⋮`.
 */
export function FolderStatusIsland({
  folderName,
  kbNames,
  orchestrator,
  exportSlot,
  onOpenFolderSettings,
  className,
}: FolderStatusIslandProps) {
  const folderInitial = folderName.trim().slice(0, 1).toUpperCase() || "П";
  const kbLabel = kbNames.length > 0 ? kbNames.join(", ") : "Только папка";

  const orchestratorName = orchestrator?.name ?? "Научный руководитель";
  const orchestratorTone =
    orchestrator && orchestrator.icon.kind !== "photo"
      ? agentHueToTileTone(orchestrator.icon.hue)
      : "accent";
  const orchestratorGlyph =
    orchestrator?.icon.kind === "glyph"
      ? orchestrator.icon.glyph
      : "graduation-cap";

  return (
    <Island
      aria-label={`Контекст папки «${folderName}»`}
      className={cn(className)}
    >
      <IslandChip tile strong onClick={onOpenFolderSettings}>
        <Tile size="xs" tone="accent" aria-hidden="true">
          {folderInitial}
        </Tile>
        <span>{folderName}</span>
      </IslandChip>

      <IslandDivider />

      <IslandChip onClick={onOpenFolderSettings}>
        <Icon
          name="database"
          size="md"
          className="shrink-0 text-cite"
          aria-hidden
        />
        <span className="max-w-[calc(var(--space-12)*3)] truncate">
          <IslandScope>{kbLabel}</IslandScope>
        </span>
      </IslandChip>

      <IslandChip tile onClick={onOpenFolderSettings}>
        <Tile
          size="xs"
          tone={orchestratorTone}
          icon={orchestratorGlyph}
          aria-hidden="true"
        />
        <span className="max-w-[calc(var(--space-12)*3)] truncate">
          {orchestratorName}
        </span>
      </IslandChip>

      {exportSlot}
    </Island>
  );
}
