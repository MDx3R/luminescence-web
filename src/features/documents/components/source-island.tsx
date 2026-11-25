"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
} from "@/components/ui/menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import {
  AutocompleteSwitch,
  EXPORT_FORMATS,
  ExportItems,
  Island,
  IslandLabel,
  IslandMoreTrigger,
  MenuItemText,
  islandChipClassName,
  useIslandAnchor,
} from "@/features/documents/components/island";
import { ScopeTagsPopover } from "@/features/documents/components/scope-tags-popover";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { selectDirty } from "@/features/documents/store/source-store";
import { useSourceStore } from "@/features/documents/store/source-store-context";
import type { Source } from "@/features/sources/model";
import { withoutExtension } from "@/features/sources/selection";
import { formatDayTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Островок источника: области и теги, версии и сохранение вручную —
 * каждое сохранение создаёт версию.
 */
export function SourceIsland({
  source,
  suggestedScopeIds,
  onSave,
}: {
  source: Source;
  suggestedScopeIds: string[];
  onSave: () => void;
}) {
  const showToast = useDocumentStore((state) => state.showToast);
  const name = withoutExtension(source.name);

  return (
    <Island>
      <IslandLabel
        icon={<Icon name="sources" size="md" />}
        tooltip="Источник библиотеки · правки сохраняются вручную"
      >
        Источник
      </IslandLabel>
      <ScopeTagsPopover
        sourceId={source.id}
        tags={source.tags}
        suggestedScopeIds={suggestedScopeIds}
      />
      <VersionsPopover />
      <SaveButton onSave={onSave} />
      <Menu>
        <IslandMoreTrigger label="Ещё: оригинал, копия, экспорт" />
        <MenuContent
          side="top"
          align="end"
          aria-label="Ещё"
          className="w-[280px]"
        >
          <AutocompleteSwitch />
          <MenuSeparator />
          {source.kind === "file" && source.origin && (
            <MenuItem
              onClick={() => showToast(`Скачивается оригинал · ${source.name}`)}
              className="py-[7px]"
            >
              <Icon
                name="download"
                size="md"
                className="text-muted-foreground"
              />
              <MenuItemText
                title={`Скачать оригинал · .${source.origin.toLowerCase()}`}
                hint="файл в том виде, в каком загружен"
              />
            </MenuItem>
          )}
          <MenuItem
            onClick={() => showToast(`Создан новый источник · копия «${name}»`)}
            className="py-[7px]"
          >
            <Icon name="sources" size="md" className="text-source" />
            <MenuItemText
              title="Сохранить как новый источник"
              hint="копия с текущими правками, своя история версий"
            />
          </MenuItem>
          <MenuSeparator />
          <ExportItems formats={EXPORT_FORMATS} fileName={name} />
        </MenuContent>
      </Menu>
    </Island>
  );
}

function SaveButton({ onSave }: { onSave: () => void }) {
  const dirty = useSourceStore(selectDirty);
  const current = useSourceStore((state) => state.versions[0]?.number ?? 0);
  const label = dirty
    ? `Сохранить как версию v${current + 1} · Ctrl+S`
    : `Сохранено: все изменения в v${current}`;

  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        aria-disabled={!dirty}
        onClick={() => {
          if (dirty) onSave();
        }}
        className={cn(
          "text-label ml-0.5 h-[30px] rounded-lg px-3 font-medium",
          dirty
            ? "bg-foreground text-background hover:bg-foreground/85 cursor-pointer"
            : "text-subtle-foreground cursor-default"
        )}
      >
        {dirty ? "Сохранить" : "Сохранено"}
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * История версий: каждое сохранение, обновление страницы по ссылке или
 * правка из чата после сохранения. Ассистенты видят последнюю версию.
 */
function VersionsPopover() {
  const versions = useSourceStore((state) => state.versions);
  const showToast = useDocumentStore((state) => state.showToast);
  const dirty = useSourceStore(selectDirty);
  const anchor = useIslandAnchor();
  const current = versions[0]?.number ?? 0;
  const label = `v${current}${dirty ? " · изменён" : ""}`;

  return (
    <Popover>
      <ComposerChip
        render={<PopoverTrigger />}
        aria-label={`История версий: ${label}`}
        tooltip="История версий"
        className={cn(islandChipClassName, "text-foreground")}
      >
        <Icon name="clock" size="md" className="text-muted-foreground" />
        <span className="text-meta font-mono">{label}</span>
        <Icon
          name="chevron-down"
          size="sm"
          className="text-muted-foreground"
          aria-hidden
        />
      </ComposerChip>
      <PopoverContent
        anchor={anchor}
        side="top"
        align="center"
        aria-label="История версий"
        className="rounded-card shadow-popover w-[340px] p-1.5"
      >
        <p className="text-label text-muted-foreground px-2 pt-1 pb-1.5">
          История версий · ассистенты используют последнюю сохранённую
        </p>
        <ol>
          {dirty && (
            <VersionRow
              number={current + 1}
              note="Несохранённые правки"
              meta="сохраните, чтобы создать версию"
              draft
              current
            />
          )}
          {versions.map((version, index) => {
            const isCurrent = !dirty && index === 0;
            return (
              <VersionRow
                key={version.number}
                number={version.number}
                note={version.note}
                meta={formatDayTime(version.savedAt)}
                current={isCurrent}
              >
                {!isCurrent && (
                  <>
                    <IconButton
                      size="xs"
                      label={`Открыть версию v${version.number} для чтения`}
                      tooltipSide="top"
                      onClick={() =>
                        showToast(
                          `Открыта версия v${version.number} только для чтения`
                        )
                      }
                    >
                      <Icon name="eye" size="md" />
                    </IconButton>
                    <IconButton
                      size="xs"
                      label={`Восстановить версию v${version.number}`}
                      tooltipSide="top"
                      onClick={() =>
                        showToast(
                          `Восстановлена версия v${version.number} · сохраните, чтобы закрепить`
                        )
                      }
                    >
                      <Icon name="undo-2" size="md" />
                    </IconButton>
                  </>
                )}
              </VersionRow>
            );
          })}
        </ol>
      </PopoverContent>
    </Popover>
  );
}

function VersionRow({
  number,
  note,
  meta,
  current,
  draft = false,
  children,
}: {
  number: number;
  note: string;
  meta: string;
  current: boolean;
  draft?: boolean;
  children?: ReactNode;
}) {
  return (
    <li className="flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-hover">
      <span
        className={cn(
          "text-meta min-w-[26px] font-mono",
          current && "font-semibold",
          draft && "text-warning-foreground"
        )}
      >
        v{number}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            "text-ui",
            current && "font-semibold",
            draft && "text-warning-foreground"
          )}
        >
          {note}
        </span>
        <span className="text-caption text-subtle-foreground">{meta}</span>
      </span>
      {current && <span className="text-caption text-success">текущая</span>}
      {children}
    </li>
  );
}
