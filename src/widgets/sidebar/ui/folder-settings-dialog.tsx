"use client";

import { Popover } from "@base-ui/react/popover";
import { useState, type ReactElement } from "react";

import { agentHueToTileTone, type AgentRecord } from "@/entities/agent";
import type { FolderNode, FolderSettings } from "@/entities/folder";
import type { KnowledgeBase, Source } from "@/entities/source";
import { cn } from "@/shared/lib/utils";
import { Checkbox } from "@/shared/ui/checkbox";
import { DialogSurface } from "@/shared/ui/dialog";
import { Icon } from "@/shared/ui/icon";
import { ListRow } from "@/shared/ui/list-row";
import { Tile, type TileProps } from "@/shared/ui/tile";

type SettingsPane = "main" | "sources" | "orchestrator";

function formatSourcesCount(count: number): string {
  if (count === 0) return "Не подключены";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} источник`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} источника`;
  }
  return `${count} источников`;
}

function sourceTileTone(source: Source): TileProps["tone"] {
  const ext = (source.ext ?? "").toUpperCase();
  if (ext === "PDF") return "pdf";
  if (ext === "DOC" || ext === "DOCX") return "doc";
  if (ext === "CSV" || ext === "XLS" || ext === "XLSX") return "csv";
  if (ext === "WEB" || source.kind === "link") return "info";
  return "folder";
}

export interface FolderSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Триггер-кнопка, под которой открывается поповер (по дизайн-системе `MvpWorkspace`). */
  trigger?: ReactElement;
  align?: "start" | "center" | "end";
  sideOffset?: number;
  folder: FolderNode | null;
  settings: FolderSettings | null;
  /** Плоский список источников библиотеки (MVP). */
  sources?: readonly Source[];
  /** Совместимость со старыми вызовами. */
  knowledgeBases?: readonly KnowledgeBase[];
  agents: readonly AgentRecord[];
  onRenameFolder: (folderId: string, nextName: string) => void;
  onToggleSource?: (folderId: string, sourceId: string) => void;
  onToggleKnowledgeBase?: (folderId: string, kbId: string) => void;
  onSelectOrchestrator: (folderId: string, agentId: string) => void;
  onToggleAutocomplete: (folderId: string, enabled: boolean) => void;
  onDeleteFolder: (folderId: string) => void;
}

/**
 * Поповер «Настройки папки» (`MvpWorkspace.dc.html`):
 * открывается прямо под кнопкой настроек без затемняющей модальной подложки.
 */
export function FolderSettingsDialog({
  open,
  onOpenChange,
  trigger,
  align = "start",
  sideOffset = 6,
  folder,
  settings,
  sources = [],
  agents,
  onRenameFolder,
  onToggleSource,
  onSelectOrchestrator,
  onToggleAutocomplete,
  onDeleteFolder,
}: FolderSettingsDialogProps) {
  const [pane, setPane] = useState<SettingsPane>("main");
  const [sourceQuery, setSourceQuery] = useState("");
  const [nameOverride, setNameOverride] = useState<{
    folderId: string;
    value: string;
  } | null>(null);

  if (!folder || !settings) {
    return trigger ?? null;
  }

  const nameDraft =
    nameOverride && nameOverride.folderId === folder.id
      ? nameOverride.value
      : folder.name;

  const folderLetter = folder.initials ?? folder.name.slice(0, 1).toUpperCase();
  const attachedSourcesCount = settings.sourceIds.filter((id) =>
    sources.some((src) => src.id === id)
  ).length;
  const sourcesSubtitle = formatSourcesCount(attachedSourcesCount);
  const orchestrator =
    agents.find((agent) => agent.id === settings.agentId) ?? agents[0];
  const orchestratorLetter = orchestrator
    ? orchestrator.name.slice(0, 1).toUpperCase()
    : "А";
  const orchestratorTone: TileProps["tone"] = orchestrator
    ? orchestrator.icon.kind === "photo"
      ? "accent"
      : agentHueToTileTone(orchestrator.icon.hue)
    : "accent";

  const normalizedSourceQuery = sourceQuery.trim().toLowerCase();
  const visibleSources = normalizedSourceQuery
    ? sources.filter((src) =>
        src.name.toLowerCase().includes(normalizedSourceQuery)
      )
    : sources;

  const commitName = () => {
    const trimmed = nameDraft.trim();
    setNameOverride(null);
    if (!trimmed) return;
    if (trimmed !== folder.name) {
      onRenameFolder(folder.id, trimmed);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      commitName();
      setPane("main");
      setSourceQuery("");
    } else {
      setNameOverride(null);
    }
    onOpenChange(nextOpen);
  };

  const content = (
    <DialogSurface
      role="dialog"
      aria-label="Настройки папки"
      variant="folder-settings"
      title={pane === "orchestrator" ? "Агент по умолчанию" : undefined}
      onBack={pane === "orchestrator" ? () => setPane("main") : undefined}
      className={cn(
        "max-w-[calc(100vw-var(--space-4))]",
        pane === "orchestrator" && "p-[var(--space-2)]"
      )}
    >
      {pane === "main" ? (
        <>
          <div className="flex items-center gap-[var(--space-2-5)] border-b border-line px-[var(--space-3)] py-[var(--space-2-5)]">
            <Tile size="md" tone={folder.tone ?? "accent"} aria-hidden="true">
              {folderLetter}
            </Tile>
            <input
              type="text"
              value={nameDraft}
              aria-label="Название папки"
              onChange={(event) =>
                setNameOverride({
                  folderId: folder.id,
                  value: event.target.value,
                })
              }
              onBlur={commitName}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitName();
                  event.currentTarget.blur();
                } else if (event.key === "Escape") {
                  setNameOverride(null);
                  handleOpenChange(false);
                }
              }}
              className="h-[var(--control-md)] min-w-0 flex-1 rounded-sm border border-line-control bg-surface px-[var(--space-2-5)] text-ui-row font-medium text-ink transition-colors duration-[var(--duration-fast)] outline-none focus:border-accent"
            />
          </div>

          <div className="flex flex-col p-[var(--space-1-5)]">
            <div className="px-[var(--space-2)] py-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
              Для всех чатов папки
            </div>

            <button
              type="button"
              onClick={() => {
                setSourceQuery("");
                setPane("sources");
              }}
              className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink transition-colors duration-[var(--duration-fast)] hover:bg-hover"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm bg-cite-tint text-cite"
              >
                <Icon name="sources" size="md" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate leading-[var(--leading-ui)] text-ink">
                  Источники
                </span>
                <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {sourcesSubtitle}
                </span>
              </span>
              <Icon
                name="chevron-right"
                size="xs"
                className="shrink-0 text-faint"
                aria-hidden
              />
            </button>

            <button
              type="button"
              onClick={() => setPane("orchestrator")}
              className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink transition-colors duration-[var(--duration-fast)] hover:bg-hover"
            >
              <Tile size="sm" tone={orchestratorTone} aria-hidden="true">
                {orchestratorLetter}
              </Tile>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate leading-[var(--leading-ui)] text-ink">
                  Агент по умолчанию
                </span>
                <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {orchestrator?.name ?? "Не выбран"}
                </span>
              </span>
              <Icon
                name="chevron-right"
                size="xs"
                className="shrink-0 text-faint"
                aria-hidden
              />
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={settings.autocompleteEnabled}
              onClick={() =>
                onToggleAutocomplete(folder.id, !settings.autocompleteEnabled)
              }
              className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink transition-colors duration-[var(--duration-fast)] hover:bg-hover"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm text-muted"
              >
                <Icon name="align-left" size="md" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="min-w-0 flex-1 leading-[var(--leading-ui)] whitespace-normal text-ink">
                  Автодополнение в документах
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "relative inline-block h-[var(--status)] w-[var(--row-h)] shrink-0 rounded-pill p-0 transition-colors duration-[var(--duration-fast)]",
                  settings.autocompleteEnabled ? "bg-accent" : "bg-fill"
                )}
              >
                <span
                  className={cn(
                    "absolute top-[var(--space-0-5)] size-[var(--icon-md)] rounded-pill bg-surface shadow-hairline transition-all duration-[var(--duration-fast)]",
                    settings.autocompleteEnabled
                      ? "right-[var(--space-0-5)]"
                      : "left-[var(--space-0-5)]"
                  )}
                />
              </span>
            </button>

            <hr className="-mx-[var(--space-1-5)] my-[var(--space-1)] h-px w-auto self-stretch border-0 bg-line" />

            <button
              type="button"
              onClick={() => {
                handleOpenChange(false);
                onDeleteFolder(folder.id);
              }}
              className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-danger transition-colors duration-[var(--duration-fast)] hover:bg-danger-tint"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm text-danger"
              >
                <Icon name="trash-2" size="md" />
              </span>
              <span className="min-w-0 flex-1 truncate text-danger">
                Удалить папку
              </span>
            </button>
          </div>
        </>
      ) : null}

      {pane === "sources" ? (
        <div className="flex flex-col">
          <div className="flex h-[var(--palette-row-h)] items-center gap-[var(--space-2)] border-b border-line px-[var(--space-2)]">
            <button
              type="button"
              aria-label="Назад"
              onClick={() => setPane("main")}
              className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover hover:text-ink"
            >
              <Icon name="arrow-left" size="sm" aria-hidden />
            </button>
            <input
              type="text"
              value={sourceQuery}
              onChange={(event) => setSourceQuery(event.target.value)}
              placeholder="Источники папки…"
              aria-label="Найти источник папки"
              autoFocus
              className="min-w-0 flex-1 border-0 bg-transparent text-[length:var(--text-sm)] text-ink outline-none placeholder:text-faint"
            />
            <span className="shrink-0 pr-[var(--space-1)] text-[length:var(--text-xs)] text-subtle tabular-nums">
              {attachedSourcesCount}
            </span>
          </div>

          <div className="flex max-h-[calc(var(--row-h)*7)] flex-col gap-[var(--space-0-5)] overflow-y-auto p-[var(--space-1-5)]">
            {visibleSources.length > 0 ? (
              visibleSources.map((src) => {
                const checked = settings.sourceIds.includes(src.id);
                return (
                  <label
                    key={src.id}
                    className="box-border flex min-h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() =>
                        onToggleSource?.(folder.id, src.id)
                      }
                      aria-label={src.name}
                    />
                    <Tile size="sm" tone={sourceTileTone(src)} ext>
                      {src.ext ?? "TXT"}
                    </Tile>
                    <span className="min-w-0 flex-1 truncate">{src.name}</span>
                  </label>
                );
              })
            ) : (
              <div className="px-[var(--space-2)] py-[var(--space-3)] text-ui-row text-subtle">
                Источники не найдены
              </div>
            )}
          </div>
        </div>
      ) : null}

      {pane === "orchestrator" ? (
        <div className="mt-[var(--space-2)] flex max-h-[calc(var(--row-h)*7)] flex-col gap-[var(--space-0-5)] overflow-y-auto">
          {agents.map((agent) => {
            const active = agent.id === settings.agentId;
            const tone =
              agent.icon.kind === "photo"
                ? "accent"
                : agentHueToTileTone(agent.icon.hue);
            return (
              <ListRow
                key={agent.id}
                active={active}
                leading={
                  <Tile size="sm" tone={tone} aria-hidden="true">
                    {agent.name.slice(0, 1).toUpperCase()}
                  </Tile>
                }
                title={agent.name}
                meta={
                  active ? (
                    <Icon
                      name="check"
                      size="sm"
                      className="shrink-0 text-accent"
                      aria-hidden
                    />
                  ) : undefined
                }
                onClick={() => {
                  onSelectOrchestrator(folder.id, agent.id);
                  setPane("main");
                }}
              />
            );
          })}
        </div>
      ) : null}
    </DialogSurface>
  );

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      {trigger ? <Popover.Trigger render={trigger} /> : null}
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align={align}
          sideOffset={sideOffset}
          collisionPadding={8}
          className="z-50"
        >
          <Popover.Popup className="ds-pop-in outline-none">
            {content}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
