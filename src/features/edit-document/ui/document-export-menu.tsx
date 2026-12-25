"use client";

import type { DocumentRecord } from "@/entities/document";
import {
  buildDocumentExportPayload,
  type DocumentExportFormat,
} from "@/features/edit-document/model/comments";
import { downloadFile } from "@/shared/lib/download";
import { useToastStore } from "@/shared/model/toast";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuSwitchItem,
  MenuTrigger,
} from "@/shared/ui/menu";
import { Tile, type TileTone } from "@/shared/ui/tile";

export interface DocumentExportMenuProps {
  document: Pick<DocumentRecord, "title" | "markdown">;
  autocompleteEnabled?: boolean;
  onToggleAutocomplete?: (enabled: boolean) => void;
}

interface ExportFormatOption {
  ext: DocumentExportFormat;
  tag: string;
  name: string;
  sub: string;
  tone: TileTone;
}

const EXPORT_FORMATS: readonly ExportFormatOption[] = [
  { ext: "md", tag: "MD", name: "Markdown", sub: ".md", tone: "neutral" },
  { ext: "docx", tag: "DOCX", name: "Word", sub: ".docx", tone: "info" },
  { ext: "pdf", tag: "PDF", name: "PDF", sub: ".pdf", tone: "danger" },
  { ext: "html", tag: "HTML", name: "HTML", sub: ".html", tone: "wait" },
  { ext: "tex", tag: "TEX", name: "LaTeX", sub: ".tex", tone: "success" },
  {
    ext: "odt",
    tag: "ODT",
    name: "OpenDocument",
    sub: ".odt",
    tone: "neutral",
  },
];

/**
 * Меню действий и экспорта документа (`⋮`) в правом конце нижнего островка папки (`MvpWorkspace.dc.html`):
 * переключатель автодополнения и форматы экспорта.
 */
export function DocumentExportMenu({
  document,
  autocompleteEnabled = true,
  onToggleAutocomplete,
}: DocumentExportMenuProps) {
  const showToast = useToastStore((state) => state.showToast);

  const handleExport = (format: DocumentExportFormat) => {
    const payload = buildDocumentExportPayload(document, format);
    downloadFile(payload.fileName, payload.content, payload.mimeType);
    showToast(`Экспортировано: ${payload.fileName}`);
  };

  return (
    <Menu>
      <MenuTrigger
        render={
          <IconButton
            size="sm"
            label="Действия и экспорт"
            tooltip="Действия и экспорт"
            aria-haspopup="menu"
          >
            <Icon name="ellipsis" size="sm" />
          </IconButton>
        }
      />
      <MenuContent side="top" align="end" className="w-[var(--popover-w)]">
        {onToggleAutocomplete ? (
          <>
            <MenuSwitchItem
              checked={autocompleteEnabled}
              onCheckedChange={(checked) => {
                onToggleAutocomplete(checked);
                showToast(
                  checked
                    ? "Автодополнение включено"
                    : "Автодополнение выключено"
                );
              }}
            >
              <Icon name="align-left" size="md" aria-hidden />
              <span className="min-w-0 flex-1 truncate">Автодополнение</span>
            </MenuSwitchItem>
            <MenuSeparator />
          </>
        ) : null}
        <MenuGroup>
          <MenuGroupLabel>Экспорт</MenuGroupLabel>
          {EXPORT_FORMATS.map((item) => (
            <MenuItem key={item.ext} onClick={() => handleExport(item.ext)}>
              <Tile size="md" tone={item.tone} ext>
                {item.tag}
              </Tile>
              <span className="min-w-0 flex-1 truncate">{item.name}</span>
              <span className="flex-none text-[length:var(--text-xs)] text-faint">
                {item.sub}
              </span>
            </MenuItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
