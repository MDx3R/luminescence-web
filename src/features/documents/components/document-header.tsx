"use client";

import type { Editor } from "@tiptap/core";
import { PanelRight } from "lucide-react";
import type { ReactNode, RefObject } from "react";

import { MarkdownIcon, VisualModeIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import { TocMenu } from "@/features/documents/components/toc-menu";
import type { DocumentView } from "@/features/documents/store/document-store";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { SidebarToggle } from "@/features/workspace/components/sidebar-toggle";

const VIEW_OPTIONS = [
  { value: "visual", label: "Визуальный режим", icon: VisualModeIcon },
  { value: "markdown", label: "Исходный Markdown", icon: MarkdownIcon },
] as const satisfies readonly {
  value: DocumentView;
  label: string;
  icon: typeof VisualModeIcon;
}[];

/**
 * Шапка редактора: название с состоянием сохранения, вид текста,
 * оглавление и чат справа.
 */
export function DocumentHeader({
  editor,
  children,
  panelName,
  scrollRef,
}: {
  editor: Editor | null;
  /** Название документа и его состояние. */
  children: ReactNode;
  /** Чем назван чат справа в подсказке: «чат папки», «чат». */
  panelName: string;
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const view = useDocumentStore((state) => state.view);
  const setView = useDocumentStore((state) => state.setView);
  const panelOpen = useDocumentStore((state) => state.panelOpen);
  const togglePanel = useDocumentStore((state) => state.togglePanel);
  const panelLabel = `${panelOpen ? "Скрыть" : "Показать"} ${panelName}`;

  return (
    <header className="flex h-11 shrink-0 items-center gap-1 border-b border-border bg-background px-2">
      <SidebarToggle />
      <ToolbarDivider className="mr-1.5 ml-1" />
      {children}
      <div className="flex-1" />
      <SegmentedControl<DocumentView>
        label="Вид"
        options={VIEW_OPTIONS}
        value={view}
        onValueChange={setView}
      />
      <TocMenu
        editor={editor}
        scrollRef={scrollRef}
        disabled={view !== "visual"}
      />
      <ToolbarDivider />
      <IconButton
        label={panelLabel}
        tooltipAlign="end"
        aria-pressed={panelOpen}
        onClick={togglePanel}
      >
        <PanelRight />
      </IconButton>
    </header>
  );
}
