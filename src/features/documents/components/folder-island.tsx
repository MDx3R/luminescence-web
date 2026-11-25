"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { Icon } from "@/components/icon";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import {
  Menu,
  MenuCaption,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import {
  AutocompleteSwitch,
  EXPORT_FORMATS,
  type ExportFormat,
  ExportItems,
  Island,
  IslandLabel,
  IslandMoreTrigger,
  MenuItemText,
  islandChipClassName,
  useIslandAnchor,
} from "@/features/documents/components/island";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { folderQueries, useUpdateFolderSettings } from "@/features/folders/api";
import { presetQueries } from "@/features/presets/api";
import { PresetRadioItems } from "@/features/presets/components/preset-radio-items";
import { presetOrDefault } from "@/features/presets/model";
import {
  SourcePickerPopup,
  useSelectionSummary,
} from "@/features/sources/components/source-picker";
import type { SourceSelection } from "@/features/sources/model";
import {
  clearSelection,
  toggleSelectionItem,
} from "@/features/sources/selection";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { DOCUMENT_FORMS, SOURCE_FORMS } from "@/lib/word-forms";

const FOLDER_EXPORT_FORMATS: ExportFormat[] = [
  ...EXPORT_FORMATS,
  { extension: "tex", description: "LaTeX, ссылки как \\cite" },
  { extension: "odt", description: "OpenDocument" },
];

/**
 * Островок документа папки: источники и ассистент папки — они действуют
 * во всех её чатах, — автодополнение и экспорт.
 */
export function FolderIsland({
  folderId,
  folderName,
  folderDocumentCount,
  documentPath,
  fileName,
}: {
  folderId: string;
  folderName: string;
  folderDocumentCount: number;
  /** Путь документа внутри папки: «Главы/Глава 1. Обзор литературы.md». */
  documentPath: string;
  /** Имя файла при экспорте, без расширения. */
  fileName: string;
}) {
  const showToast = useDocumentStore((state) => state.showToast);

  return (
    <Island>
      <IslandLabel
        icon={<Icon name="folder" size="md" />}
        tooltip="Настройки папки: действуют во всех её чатах"
      >
        {folderName}
      </IslandLabel>
      <FolderSourcesPicker
        folderId={folderId}
        folderDocumentCount={folderDocumentCount}
      />
      <FolderPresetMenu folderId={folderId} />
      <Menu>
        <IslandMoreTrigger label="Ещё: автодополнение и экспорт" />
        <MenuContent
          side="top"
          align="end"
          aria-label="Ещё"
          className="w-[280px]"
        >
          <AutocompleteSwitch />
          <MenuSeparator />
          <ExportItems formats={FOLDER_EXPORT_FORMATS} fileName={fileName}>
            <MenuItem
              onClick={() =>
                showToast(`Сохранено в источники · ${documentPath}`)
              }
              className="py-[7px]"
            >
              <Icon name="sources" size="md" className="text-source" />
              <MenuItemText
                title="Как источник"
                hint="в библиотеку, с областью знаний и тегами"
              />
            </MenuItem>
            <MenuSeparator />
          </ExportItems>
        </MenuContent>
      </Menu>
    </Island>
  );
}

/** Источники папки: для всех её чатов, документы папки видны всегда. */
function FolderSourcesPicker({
  folderId,
  folderDocumentCount,
}: {
  folderId: string;
  folderDocumentCount: number;
}) {
  const { data: settings } = useSuspenseQuery(folderQueries.settings(folderId));
  const update = useUpdateFolderSettings(folderId);
  const anchor = useIslandAnchor();
  const selection = settings.sources;
  const setSources = (sources: SourceSelection) =>
    update((current) => ({ ...current, sources }));
  const summary = useSelectionSummary(selection);
  const folderDocuments = formatCount(folderDocumentCount, DOCUMENT_FORMS);
  const library = summary.library
    ? "вся библиотека"
    : `${formatCount(summary.matched.length, SOURCE_FORMS)} из библиотеки`;
  const tooltip = `Источники папки: ${library} и ${folderDocuments} самой папки`;

  return (
    <Popover>
      <ComposerChip
        render={<PopoverTrigger />}
        aria-label={tooltip}
        tooltip={tooltip}
        className={cn(
          islandChipClassName,
          summary.empty ? "text-caution" : "text-foreground"
        )}
      >
        <Icon name="layers" size="md" className="text-source" />
        <span className="max-w-[150px] truncate">{summary.label}</span>
        <Icon
          name="chevron-down"
          size="sm"
          className="text-muted-foreground"
          aria-hidden
        />
      </ComposerChip>
      <SourcePickerPopup
        anchor={anchor}
        side="top"
        title="Источники папки"
        subtitle="для всех чатов папки"
        notice={
          <p className="border-separator text-meta text-muted-foreground border-b px-3 py-2">
            Документы самой папки ассистенты видят всегда: {folderDocuments}
          </p>
        }
        selection={selection}
        onModeChange={(mode) => setSources({ ...selection, mode })}
        onToggle={(item) => setSources(toggleSelectionItem(selection, item))}
        onClear={() => setSources(clearSelection(selection))}
      />
    </Popover>
  );
}

/** Ассистент папки: по умолчанию во всех чатах, где не выбран свой. */
function FolderPresetMenu({ folderId }: { folderId: string }) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const { data: settings } = useSuspenseQuery(folderQueries.settings(folderId));
  const update = useUpdateFolderSettings(folderId);
  const anchor = useIslandAnchor();
  const preset = presetOrDefault(presets, settings.presetId);

  return (
    <Menu>
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={`Ассистент папки: ${preset.name}`}
        tooltip="Ассистент папки: по умолчанию во всех её чатах"
        className={cn(islandChipClassName, "text-foreground gap-1.5 pl-1.5")}
      >
        <EntityAvatar
          size="2xs"
          initial={preset.initial}
          color={preset.avatar.color}
          tint={preset.avatar.tint}
        />
        <span className="max-w-[150px] truncate">{preset.name}</span>
        <Icon
          name="chevron-down"
          size="sm"
          className="text-muted-foreground"
          aria-hidden
        />
      </ComposerChip>
      <MenuContent
        anchor={anchor}
        side="top"
        align="center"
        aria-label="Ассистент папки"
        className="w-[330px]"
      >
        <MenuCaption>
          Ассистент папки · наследуется чатами, где свой не выбран
        </MenuCaption>
        <PresetRadioItems
          value={preset.id}
          onSelect={(next) =>
            update((current) => ({ ...current, presetId: next.id }))
          }
        />
      </MenuContent>
    </Menu>
  );
}
