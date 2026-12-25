"use client";

import { useState } from "react";

import { agentHueToTileTone, type AgentRecord } from "@/entities/agent";
import type { FolderNode, FolderSettings } from "@/entities/folder";
import type { KnowledgeBase, Source } from "@/entities/source";
import { RenameField, useRenameItemStore } from "@/features/rename-item";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFolderSettingsBody,
  type DialogFolderSettingsRow,
  DialogSurface,
} from "@/shared/ui/dialog";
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

/** Единый диалог «Настройки папки» (MVP): имя, плоские источники папки, агент по умолчанию и автодополнение. */
export function FolderSettingsDialog({
  open,
  onOpenChange,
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
  const renameTarget = useRenameItemStore((state) => state.target);
  const renameDraft = useRenameItemStore((state) => state.draft);
  const startRename = useRenameItemStore((state) => state.start);
  const setRenameDraft = useRenameItemStore((state) => state.setDraft);
  const cancelRename = useRenameItemStore((state) => state.cancel);
  const commitRename = useRenameItemStore((state) => state.commit);

  if (!folder || !settings) return null;

  const isRenaming =
    renameTarget?.kind === "folder" && renameTarget.id === folder.id;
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

  const normalizedSourceQuery = sourceQuery.trim().toLowerCase();
  const visibleSources = normalizedSourceQuery
    ? sources.filter((src) =>
        src.name.toLowerCase().includes(normalizedSourceQuery)
      )
    : sources;

  const rows: DialogFolderSettingsRow[] = [
    {
      kind: "nav",
      id: "sources",
      leadTone: "cite",
      leadIcon: "sources",
      title: "Источники папки",
      subtitle: sourcesSubtitle,
      onClick: () => {
        setSourceQuery("");
        setPane("sources");
      },
    },
    {
      kind: "nav",
      id: "orchestrator",
      leadTone: "letter",
      leadLetter: orchestratorLetter,
      title: "Агент по умолчанию",
      subtitle: orchestrator?.name ?? "Не выбран",
      onClick: () => setPane("orchestrator"),
    },
    {
      kind: "switch",
      id: "autocomplete",
      leadIcon: "sparkles",
      title: "Автодополнение в документах",
      checked: settings.autocompleteEnabled,
      onToggle: () =>
        onToggleAutocomplete(folder.id, !settings.autocompleteEnabled),
    },
    { kind: "divider", id: "div-danger" },
    {
      kind: "danger",
      id: "delete",
      leadIcon: "trash-2",
      title: "Удалить папку",
      onClick: () => {
        onOpenChange(false);
        onDeleteFolder(folder.id);
      },
    },
  ];

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setPane("main");
      setSourceQuery("");
      cancelRename();
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        aria-label="Настройки папки"
        className="border-0 bg-transparent p-0 shadow-none"
      >
        <DialogSurface
          role="presentation"
          variant="folder-settings"
          title={pane === "orchestrator" ? "Агент по умолчанию" : undefined}
          onBack={pane === "orchestrator" ? () => setPane("main") : undefined}
          className={pane === "orchestrator" ? "p-[var(--space-2)]" : undefined}
        >
          {pane === "main" ? (
            isRenaming ? (
              <div className="flex items-center gap-[var(--space-2)] border-b border-line px-[var(--space-3)] py-[var(--space-2-5)]">
                <Tile size="md" tone={folder.tone ?? "accent"}>
                  {folderLetter}
                </Tile>
                <RenameField
                  value={renameDraft}
                  ariaLabel="Название папки"
                  onChange={setRenameDraft}
                  onCancel={cancelRename}
                  onCommit={() =>
                    commitRename((target, nextName) => {
                      if (target.kind === "folder") {
                        onRenameFolder(target.id, nextName);
                      }
                    })
                  }
                />
              </div>
            ) : (
              <DialogFolderSettingsBody
                folderLetter={folderLetter}
                folderName={folder.name}
                groupLabel="Настройки папки"
                rows={rows}
                onRename={() =>
                  startRename({
                    kind: "folder",
                    id: folder.id,
                    initialName: folder.name,
                  })
                }
              />
            )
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
                        <span className="min-w-0 flex-1 truncate">
                          {src.name}
                        </span>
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
      </DialogContent>
    </Dialog>
  );
}
