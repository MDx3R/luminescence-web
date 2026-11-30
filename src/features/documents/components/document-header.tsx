"use client";

import type { Editor } from "@tiptap/core";
import type { ReactNode, RefObject } from "react";

import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { WorkspaceHeader } from "@/components/ui/workspace-header";
import { TocMenu } from "@/features/documents/components/toc-menu";
import type { DocumentView } from "@/features/documents/store/document-store";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { SidebarToggle } from "@/features/workspace/components/sidebar-toggle";

const VIEW_OPTIONS = [
  { value: "visual", label: "Визуальный режим", icon: "align-left" },
  { value: "markdown", label: "Исходный Markdown", icon: "markdown" },
] as const satisfies readonly {
  value: DocumentView;
  label: string;
  icon: "align-left" | "markdown";
}[];

/**
 * Шапка редактора: название с состоянием сохранения, вид текста,
 * оглавление и чат справа.
 */
export function DocumentHeader({
  editor,
  children,
  panelName,
  panelIcon = "panel-right",
  panelLabelOverride,
  scrollRef,
}: {
  editor: Editor | null;
  /** Название документа и его состояние. */
  children: ReactNode;
  /** Чем назван чат справа в подсказке: «чат папки», «чат». */
  panelName: string;
  /** Значок правой кнопки шапки (для источника — настройки). */
  panelIcon?: IconName;
  /** Подпись правой кнопки, если отличается от «Показать/Скрыть <panelName>». */
  panelLabelOverride?: string;
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const view = useDocumentStore((state) => state.view);
  const setView = useDocumentStore((state) => state.setView);
  const panelOpen = useDocumentStore((state) => state.panelOpen);
  const togglePanel = useDocumentStore((state) => state.togglePanel);
  const panelLabel =
    panelLabelOverride ?? `${panelOpen ? "Скрыть" : "Показать"} ${panelName}`;

  return (
    <WorkspaceHeader
      ariaLabel={panelName}
      sidebarToggle={<SidebarToggle />}
      title=""
      statusSlot={children}
      actions={
        <>
          <SegmentedControl<DocumentView>
            label="Вид"
            options={VIEW_OPTIONS}
            value={view}
            onValueChange={setView}
            itemClassName="w-[var(--control-sm)] flex-none"
          />
          <TocMenu
            editor={editor}
            scrollRef={scrollRef}
            disabled={view !== "visual"}
          />
          <IconButton
            label={panelLabel}
            tooltipAlign="end"
            aria-pressed={panelOpen}
            onClick={togglePanel}
          >
            <Icon name={panelIcon} size="lg" />
          </IconButton>
        </>
      }
    />
  );
}
