"use client";

import type { ReactNode } from "react";
import { Group, Panel } from "react-resizable-panels";

import { ResizeHandle } from "@/components/ui/resize-handle";
import { useDocumentStore } from "@/features/documents/store/document-store-context";

/** Редактор и чат рядом с ним; чат можно спрятать и растянуть. */
export function DocumentLayout({
  children,
  panel,
}: {
  children: ReactNode;
  panel: ReactNode;
}) {
  const panelOpen = useDocumentStore((state) => state.panelOpen);

  return (
    <Group orientation="horizontal" className="h-full">
      <Panel id="document" minSize={480}>
        {children}
      </Panel>
      {panelOpen && <ResizeHandle />}
      {panelOpen && (
        <Panel
          id="document-chat"
          defaultSize={380}
          minSize={320}
          maxSize={460}
          groupResizeBehavior="preserve-pixel-size"
        >
          {panel}
        </Panel>
      )}
    </Group>
  );
}
