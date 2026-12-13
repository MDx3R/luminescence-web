"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { FolderPicker, folderTreeQueryOptions } from "@/entities/folder";
import {
  countSourcesByTag,
  countSourcesInKnowledgeBase,
  formatTagHash,
  sourceLibraryQueryOptions,
} from "@/entities/source";
import { useSourceMutations } from "@/features/manage-sources/api/mutations";
import { useManageSourcesStore } from "@/features/manage-sources/model/store";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/shared/ui/menu";
import { TextInput } from "@/shared/ui/text-input";

export interface SourcesZonesPanelProps {
  className?: string;
}

/**
 * Навигация и управление 3-зонной библиотекой источников:
 * «Базы знаний», плоские `#теги` и «Все источники» (без «Областей»).
 */
export function SourcesZonesPanel({ className }: SourcesZonesPanelProps) {
  const activeZone = useManageSourcesStore((state) => state.activeZone);
  const setActiveZone = useManageSourcesStore((state) => state.setActiveZone);
  const setUploadModalOpen = useManageSourcesStore(
    (state) => state.setUploadModalOpen
  );
  const attachFolderKbId = useManageSourcesStore(
    (state) => state.attachFolderKbId
  );
  const setAttachFolderKbId = useManageSourcesStore(
    (state) => state.setAttachFolderKbId
  );

  const [newKbName, setNewKbName] = useState("");
  const [creatingKb, setCreatingKb] = useState(false);
  const [renamingKbId, setRenamingKbId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [folderQuery, setFolderQuery] = useState("");

  const { data: library } = useQuery(sourceLibraryQueryOptions());
  const { data: folderTree } = useQuery(folderTreeQueryOptions());

  const {
    createKb,
    renameKb,
    duplicateKb,
    deleteKb,
    addKbToFolder,
    removeTag,
  } = useSourceMutations();

  const knowledgeBases = library?.knowledgeBases ?? [];
  const tags = library?.tags ?? [];
  const sources = library?.sources ?? [];
  const folders = folderTree?.folders ?? [];

  const filteredFolders = folders.filter((folder) => {
    const query = folderQuery.trim().toLowerCase();
    return !query || folder.name.toLowerCase().includes(query);
  });

  function handleCreateKb() {
    const trimmed = newKbName.trim();
    if (!trimmed) return;
    const created = createKb(trimmed);
    setNewKbName("");
    setCreatingKb(false);
    setActiveZone({ kind: "kb", kbId: created.id });
  }

  function handleCommitRename(kbId: string) {
    if (renameDraft.trim()) {
      renameKb(kbId, renameDraft);
    }
    setRenamingKbId(null);
    setRenameDraft("");
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-[var(--space-4)] p-[var(--space-3)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-[var(--space-2)]">
        <button
          type="button"
          aria-current={activeZone.kind === "all" ? "page" : undefined}
          onClick={() => setActiveZone({ kind: "all" })}
          className={cn(
            "flex min-h-[var(--row-h)] flex-1 cursor-pointer items-center justify-between rounded-sm border-0 px-[var(--space-2)] text-left text-ui-row",
            activeZone.kind === "all"
              ? "bg-selected font-medium text-ink"
              : "bg-transparent text-muted hover:bg-hover hover:text-ink"
          )}
        >
          <span>Все источники</span>
          <span
            className={cn(
              "text-[length:var(--text-xs)] tabular-nums",
              activeZone.kind === "all" ? "text-muted" : "text-subtle"
            )}
          >
            {`${sources.length}`}
          </span>
        </button>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setUploadModalOpen(true)}
        >
          Загрузить
        </Button>
      </div>

      <section
        aria-label="Базы знаний"
        className="flex flex-col gap-[var(--space-1-5)]"
      >
        <div className="flex items-center justify-between px-[var(--space-2)]">
          <span className="text-[length:var(--text-xs)] font-medium text-subtle">
            Базы знаний
          </span>
          <IconButton
            size="sm"
            label="Создать базу знаний"
            tooltip="Создать базу знаний"
            onClick={() => setCreatingKb((open) => !open)}
          >
            <Icon name="plus" size="sm" />
          </IconButton>
        </div>

        {creatingKb ? (
          <div className="flex items-center gap-[var(--space-1-5)] px-[var(--space-1)]">
            <TextInput
              aria-label="Название новой базы знаний"
              value={newKbName}
              placeholder="Название базы знаний…"
              onChange={(event) => setNewKbName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleCreateKb();
                } else if (event.key === "Escape") {
                  setCreatingKb(false);
                  setNewKbName("");
                }
              }}
            />
            <Button variant="primary" size="sm" onClick={handleCreateKb}>
              Создать
            </Button>
          </div>
        ) : null}

        <div className="flex flex-col gap-[var(--space-0-5)]">
          {knowledgeBases.map((kb) => {
            const isSelected =
              activeZone.kind === "kb" && activeZone.kbId === kb.id;
            const count = countSourcesInKnowledgeBase(sources, kb.id);
            const isRenaming = renamingKbId === kb.id;

            if (isRenaming) {
              return (
                <div
                  key={kb.id}
                  className="flex items-center gap-[var(--space-1)] px-[var(--space-1)]"
                >
                  <TextInput
                    aria-label="Новое название базы знаний"
                    value={renameDraft}
                    onChange={(event) => setRenameDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleCommitRename(kb.id);
                      } else if (event.key === "Escape") {
                        setRenamingKbId(null);
                      }
                    }}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCommitRename(kb.id)}
                  >
                    Сохранить
                  </Button>
                </div>
              );
            }

            return (
              <div
                key={kb.id}
                className={cn(
                  "group flex min-h-[var(--row-h)] items-center gap-[var(--space-1)] rounded-sm px-[var(--space-2)]",
                  isSelected ? "bg-selected text-ink" : "hover:bg-hover"
                )}
              >
                <button
                  type="button"
                  aria-current={isSelected ? "page" : undefined}
                  onClick={() => setActiveZone({ kind: "kb", kbId: kb.id })}
                  className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-[var(--space-2)] border-0 bg-transparent p-0 text-left text-ui-row text-inherit"
                >
                  <span className="truncate">{kb.name}</span>
                  <span
                    className={cn(
                      "text-[length:var(--text-xs)] tabular-nums",
                      isSelected ? "text-muted" : "text-subtle"
                    )}
                  >
                    {`${count}`}
                  </span>
                </button>

                <PopoverPrimitive.Root
                  open={attachFolderKbId === kb.id}
                  onOpenChange={(open) => {
                    setAttachFolderKbId(open ? kb.id : null);
                    if (!open) setFolderQuery("");
                  }}
                >
                  <PopoverPrimitive.Trigger
                    aria-label={`Добавить базу «${kb.name}» в папку`}
                    className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-subtle hover:bg-fill hover:text-ink"
                  >
                    <Icon name="folder" size="sm" aria-hidden />
                  </PopoverPrimitive.Trigger>
                  <PopoverPrimitive.Portal>
                    <PopoverPrimitive.Positioner
                      sideOffset={8}
                      className="z-50"
                    >
                      <PopoverPrimitive.Popup className="outline-none">
                        <FolderPicker
                          ariaLabel="Добавить базу в папку"
                          query={folderQuery}
                          onQueryChange={setFolderQuery}
                          groups={[
                            {
                              title: "Папки",
                              items: filteredFolders.map((folder) => ({
                                id: folder.id,
                                name: folder.name,
                                tone: folder.tone,
                                active: kb.folderIds.includes(folder.id),
                                onSelect: () => {
                                  addKbToFolder(kb.id, folder.id, folder.name);
                                  setAttachFolderKbId(null);
                                  setFolderQuery("");
                                },
                              })),
                            },
                          ]}
                        />
                      </PopoverPrimitive.Popup>
                    </PopoverPrimitive.Positioner>
                  </PopoverPrimitive.Portal>
                </PopoverPrimitive.Root>

                <Menu>
                  <MenuTrigger
                    aria-label={`Действия с базой «${kb.name}»`}
                    className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-subtle hover:bg-fill hover:text-ink"
                  >
                    <Icon name="ellipsis" size="sm" aria-hidden />
                  </MenuTrigger>
                  <MenuContent>
                    <MenuItem
                      onClick={() => {
                        setRenamingKbId(kb.id);
                        setRenameDraft(kb.name);
                      }}
                    >
                      Переименовать
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        const copy = duplicateKb(kb.id);
                        if (copy) {
                          setActiveZone({ kind: "kb", kbId: copy.id });
                        }
                      }}
                    >
                      Дублировать
                    </MenuItem>
                    <MenuItem onClick={() => setAttachFolderKbId(kb.id)}>
                      Добавить базу в папку
                    </MenuItem>
                    <MenuSeparator />
                    <MenuItem
                      className="text-danger"
                      onClick={() => {
                        deleteKb(kb.id);
                        if (isSelected) {
                          setActiveZone({ kind: "all" });
                        }
                      }}
                    >
                      Удалить
                    </MenuItem>
                  </MenuContent>
                </Menu>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Теги"
        className="flex flex-col gap-[var(--space-1-5)]"
      >
        <div className="px-[var(--space-2)] text-[length:var(--text-xs)] font-medium text-subtle">
          Теги
        </div>

        {tags.length === 0 ? (
          <span className="px-[var(--space-2)] text-[length:var(--text-xs)] text-subtle">
            Тегов пока нет
          </span>
        ) : (
          <div className="flex flex-wrap gap-[var(--space-1-5)] px-[var(--space-1)]">
            {tags.map((tag) => {
              const active =
                activeZone.kind === "tag" && activeZone.tag === tag.name;
              const count = countSourcesByTag(sources, tag.name);
              return (
                <div
                  key={tag.id}
                  className={cn(
                    "inline-flex h-[var(--tile-24)] items-center gap-[var(--space-1)] rounded-pill pr-[var(--space-1)] pl-[var(--space-2)] text-[length:var(--text-xs)]",
                    active
                      ? "bg-tag-tint font-medium text-tag"
                      : "border border-line bg-surface text-muted hover:bg-hover hover:text-ink"
                  )}
                >
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setActiveZone(
                        active
                          ? { kind: "all" }
                          : { kind: "tag", tag: tag.name }
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-[var(--space-1)] border-0 bg-transparent p-0 font-[inherit] text-inherit"
                  >
                    <span>{formatTagHash(tag.name)}</span>
                    <span className="text-subtle tabular-nums">{`${count}`}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Удалить тег ${formatTagHash(tag.name)}`}
                    onClick={() => {
                      removeTag(tag.name);
                      if (active) {
                        setActiveZone({ kind: "all" });
                      }
                    }}
                    className="inline-flex size-[var(--tile-18)] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-subtle hover:text-danger"
                  >
                    <Icon name="close" size="xs" aria-hidden />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
