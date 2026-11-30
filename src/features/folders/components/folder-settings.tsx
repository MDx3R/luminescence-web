"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

type FolderSettingsProps = {
  name: string;
  letter: string;
  color?: string;
  tint?: string;
  sourcesZone?: string;
  sourcesTags?: string;
  orchestratorName: string;
  orchestratorLetter: string;
  autocomplete: boolean;
  onRename?: (next: string) => void;
  onOpenSources?: () => void;
  onOpenOrchestrator?: () => void;
  onAutocompleteChange?: (checked: boolean) => void;
  onDelete?: () => void;
  className?: string;
};

/** Диалог настроек папки: имя, источники, оркестратор, автодополнение и удаление. */
export function FolderSettings({
  name,
  letter,
  color = "var(--accent-ink)",
  tint = "var(--accent-tint)",
  sourcesZone = "Теория",
  sourcesTags = "#вуз/методички, #препринт",
  orchestratorName,
  orchestratorLetter,
  autocomplete,
  onRename,
  onOpenSources,
  onOpenOrchestrator,
  onAutocompleteChange,
  onDelete,
  className,
}: FolderSettingsProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);

  function save() {
    const next = draft.trim();
    if (!next) return;
    onRename?.(next);
    setEditing(false);
  }

  return (
    <div
      role="dialog"
      aria-label="Настройки папки"
      className={cn(
        "box-border flex w-[var(--sidebar-w)] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface p-[var(--space-4)] shadow-[var(--shadow-palette)]",
        className
      )}
    >
      <div className="flex items-center gap-[var(--space-2-5)] px-[var(--space-3)] pt-[var(--space-3)] pb-[var(--space-2-5)]">
        <Tile size={32} color={color} tint={tint} className="leading-[1.5]">
          {letter}
        </Tile>
        {editing ? (
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                save();
              } else if (event.key === "Escape") {
                event.preventDefault();
                setEditing(false);
              }
            }}
            aria-label="Название папки"
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[16px] leading-[1.4] font-medium text-ink caret-accent outline-none"
          />
        ) : (
          <span className="min-w-0 flex-1 truncate text-[16px] leading-[1.4] font-medium text-ink">
            {name}
          </span>
        )}
        {editing ? (
          <span className="inline-flex items-center gap-[var(--space-0-5)]">
            <IconButton
              label="Отменить"
              onClick={() => setEditing(false)}
              className="[&_svg]:size-[var(--icon-md)]"
            >
              <Icon name="close" size="md" />
            </IconButton>
            <IconButton
              label="Сохранить"
              disabled={!draft.trim()}
              onClick={save}
              className="text-accent-ink disabled:text-faint [&_svg]:size-[var(--icon-md)]"
            >
              <Icon name="check" size="md" />
            </IconButton>
          </span>
        ) : (
          <IconButton
            label="Переименовать"
            onClick={() => {
              setDraft(name);
              setEditing(true);
            }}
            className="[&_svg]:size-[var(--icon-md)]"
          >
            <Icon name="pencil" size="md" />
          </IconButton>
        )}
      </div>

      <div className="flex flex-col px-[var(--space-1-5)] pb-[var(--space-1-5)]">
        <div className="px-[var(--space-2)] py-[var(--space-1)] text-[12px] leading-[1.35] text-faint">
          Для всех чатов папки
        </div>

        <button
          type="button"
          onClick={onOpenSources}
          className="flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-4)] py-[var(--space-1-5)] text-left text-ui-row text-ink hover:bg-hover"
        >
          <span
            aria-hidden="true"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-cite-tint text-cite"
          >
            <Icon name="sources" size="md" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Источники</span>
            <span className="truncate text-[12px] leading-[1.35] text-subtle">
              <span className="text-cite">{sourcesZone}</span>{" "}
              <span className="text-tag">{sourcesTags}</span>
            </span>
          </span>
          <span aria-hidden="true" className="inline-flex text-faint">
            <Icon name="chevron-right" size="sm" />
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenOrchestrator}
          className="flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-4)] py-[var(--space-1-5)] text-left text-ui-row text-ink hover:bg-hover"
        >
          <Tile
            size={24}
            color="var(--accent)"
            tint="var(--accent-tint)"
            className="leading-[1.4]"
          >
            {orchestratorLetter}
          </Tile>
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Оркестратор</span>
            <span className="truncate text-[12px] leading-[1.35] text-subtle">
              {orchestratorName}
            </span>
          </span>
          <span aria-hidden="true" className="inline-flex text-faint">
            <Icon name="chevron-right" size="sm" />
          </span>
        </button>

        <div className="flex min-h-[var(--row-h)] w-full items-center gap-[var(--space-2-5)] rounded-md px-[var(--space-4)] py-[var(--space-1-5)] text-left text-ui-row text-ink">
          <span
            aria-hidden="true"
            className="inline-block size-6 shrink-0 rounded-[7px] text-muted"
          >
            <Icon name="sparkles-dashed" size="md" className="align-top" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            Автодополнение в документах
          </span>
          <Switch
            checked={autocomplete}
            onCheckedChange={onAutocompleteChange}
            aria-label="Автодополнение в документах"
          />
        </div>

        <div className="mx-[2px] my-[var(--space-1)] h-px bg-line" />

        <button
          type="button"
          onClick={onDelete}
          className="flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-4)] py-[var(--space-1-5)] text-left text-ui-row text-danger hover:bg-danger-tint"
        >
          <span
            aria-hidden="true"
            className="inline-block size-6 shrink-0 rounded-[7px] text-danger"
          >
            <Icon name="trash-2" size="md" className="align-top" />
          </span>
          Удалить папку
        </button>
      </div>
    </div>
  );
}
