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
  MenuTrigger,
} from "@/shared/ui/menu";
import { Tile } from "@/shared/ui/tile";

export interface DocumentExportMenuProps {
  document: Pick<DocumentRecord, "title" | "markdown">;
}

/**
 * Меню действий документа (`⋮`): содержит только экспорт (.md / .txt)
 * согласно доске ChatPanel.dc.html@97e716f.
 */
export function DocumentExportMenu({ document }: DocumentExportMenuProps) {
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
            size="md"
            label="Ещё"
            tooltip="Экспорт документа"
            aria-haspopup="menu"
          >
            <Icon name="ellipsis-vertical" size="md" />
          </IconButton>
        }
      />
      <MenuContent align="end" className="w-[var(--popover-w)]">
        <MenuGroup>
          <MenuGroupLabel>Экспорт</MenuGroupLabel>
          <MenuItem onClick={() => handleExport("md")}>
            <Tile size="md" tone="accent" ext>
              MD
            </Tile>
            <span className="min-w-0 flex-1 truncate">Markdown · .md</span>
          </MenuItem>
          <MenuItem onClick={() => handleExport("txt")}>
            <Tile size="md" tone="folder" ext>
              TXT
            </Tile>
            <span className="min-w-0 flex-1 truncate">Текст · .txt</span>
          </MenuItem>
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
