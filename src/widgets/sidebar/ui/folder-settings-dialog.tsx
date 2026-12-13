"use client";

import { useState } from "react";

import type { AgentRecord } from "@/entities/agent";
import type { FolderNode, FolderSettings } from "@/entities/folder";
import type { KnowledgeBase } from "@/entities/source";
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
import { Tile } from "@/shared/ui/tile";

type SettingsPane = "main" | "kbs" | "orchestrator";

export interface FolderSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folder: FolderNode | null;
  settings: FolderSettings | null;
  knowledgeBases: readonly KnowledgeBase[];
  agents: readonly AgentRecord[];
  onRenameFolder: (folderId: string, nextName: string) => void;
  onToggleKnowledgeBase: (folderId: string, kbId: string) => void;
  onSelectOrchestrator: (folderId: string, agentId: string) => void;
  onToggleAutocomplete: (folderId: string, enabled: boolean) => void;
  onDeleteFolder: (folderId: string) => void;
}

/** Единый диалог «Настройки папки»: имя, базы знаний, оркестратор и автодополнение. */
export function FolderSettingsDialog({
  open,
  onOpenChange,
  folder,
  settings,
  knowledgeBases,
  agents,
  onRenameFolder,
  onToggleKnowledgeBase,
  onSelectOrchestrator,
  onToggleAutocomplete,
  onDeleteFolder,
}: FolderSettingsDialogProps) {
  const [pane, setPane] = useState<SettingsPane>("main");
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
  const attachedKbs = knowledgeBases.filter((kb) =>
    settings.kbIds.includes(kb.id)
  );
  const kbSubtitle =
    attachedKbs.length > 0
      ? attachedKbs.map((kb) => kb.name).join(", ")
      : "Не подключены";
  const orchestrator =
    agents.find((agent) => agent.id === settings.agentId) ?? agents[0];
  const orchestratorLetter = orchestrator
    ? orchestrator.name.slice(0, 1).toUpperCase()
    : "А";

  const rows: DialogFolderSettingsRow[] = [
    {
      kind: "nav",
      id: "kbs",
      leadTone: "cite",
      leadIcon: "database",
      title: "Базы знаний",
      subtitle: kbSubtitle,
      onClick: () => setPane("kbs"),
    },
    {
      kind: "nav",
      id: "orchestrator",
      leadTone: "letter",
      leadLetter: orchestratorLetter,
      title: "Оркестратор",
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
          title={
            pane === "kbs"
              ? "Базы знаний"
              : pane === "orchestrator"
                ? "Оркестратор"
                : undefined
          }
          onBack={pane !== "main" ? () => setPane("main") : undefined}
          className={pane !== "main" ? "p-[var(--space-2)]" : undefined}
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

          {pane === "kbs" ? (
            <div className="mt-[var(--space-2)] flex flex-col gap-[var(--space-0-5)]">
              {knowledgeBases.map((kb) => {
                const checked = settings.kbIds.includes(kb.id);
                return (
                  <label
                    key={kb.id}
                    className="box-border flex min-h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row text-ink hover:bg-hover"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() =>
                        onToggleKnowledgeBase(folder.id, kb.id)
                      }
                      aria-label={kb.name}
                    />
                    <span className="min-w-0 flex-1 truncate">{kb.name}</span>
                  </label>
                );
              })}
            </div>
          ) : null}

          {pane === "orchestrator" ? (
            <div className="mt-[var(--space-2)] flex flex-col gap-[var(--space-0-5)]">
              {agents.map((agent) => {
                const active = agent.id === settings.agentId;
                return (
                  <ListRow
                    key={agent.id}
                    active={active}
                    leading={
                      <Tile size="sm" tone="accent" aria-hidden="true">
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
