"use client";

import type { AgentRecord } from "@/entities/agent";
import { agentHueToTileTone } from "@/entities/agent";
import { formatCount } from "@/shared/lib/plural";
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
  onOpenFolderSettings?: () => void;
  className?: string;
}

/**
 * Упрощённая статус-пилюля папки внизу редактора (Базы знаний + оркестратор).
 * Клик открывает настройки папки через `onOpenFolderSettings`.
 */
export function FolderStatusIsland({
  folderName,
  kbNames,
  orchestrator,
  onOpenFolderSettings,
  className,
}: FolderStatusIslandProps) {
  const kbLabel =
    kbNames.length === 0
      ? "Только папка"
      : kbNames.length === 1
        ? (kbNames[0] ?? "Только папка")
        : formatCount(kbNames.length, ["база", "базы", "баз"]);

  const orchestratorName = orchestrator?.name ?? "Универсальный";
  const orchestratorTone =
    orchestrator && orchestrator.icon.kind !== "photo"
      ? agentHueToTileTone(orchestrator.icon.hue)
      : "accent";
  const orchestratorInitial = orchestratorName.slice(0, 1).toUpperCase();

  return (
    <Island
      aria-label={`Контекст папки «${folderName}»`}
      className={cn(className)}
    >
      <IslandChip strong onClick={onOpenFolderSettings}>
        <Icon name="folder" size="sm" className="text-muted" />
        <span className="max-w-[var(--popover-w)] truncate">{folderName}</span>
      </IslandChip>

      <IslandDivider />

      <IslandChip onClick={onOpenFolderSettings}>
        <Icon name="database" size="sm" className="text-cite" />
        <IslandScope>{kbLabel}</IslandScope>
      </IslandChip>

      <IslandDivider />

      <IslandChip tile onClick={onOpenFolderSettings}>
        <Tile size="xs" tone={orchestratorTone}>
          {orchestratorInitial}
        </Tile>
        <span>{orchestratorName}</span>
        <Icon name="sliders-horizontal" size="sm" className="text-muted" />
      </IslandChip>
    </Island>
  );
}
