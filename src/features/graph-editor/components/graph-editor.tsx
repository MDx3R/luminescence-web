"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ReactFlowProvider } from "@xyflow/react";
import { notFound } from "next/navigation";
import { Group, Panel } from "react-resizable-panels";

import { ResizeHandle } from "@/components/ui/resize-handle";
import { CanvasToolbar } from "@/features/graph-editor/components/canvas-toolbar";
import { EditorHeader } from "@/features/graph-editor/components/editor-header";
import { GraphCanvas } from "@/features/graph-editor/components/graph-canvas";
import { StageStrip } from "@/features/graph-editor/components/stage-strip";
import { InspectorPanel } from "@/features/graph-editor/inspector/inspector-panel";
import {
  EditorStoreProvider,
  useEditorStore,
} from "@/features/graph-editor/store/editor-store-context";
import { graphQueries } from "@/features/graphs/api";
import type { Graph } from "@/features/graphs/model";

/** Экран S2: редактор графа с правой панелью S3. */
export function GraphEditor({ graphId }: { graphId: string }) {
  const { data: graph } = useSuspenseQuery(graphQueries.detail(graphId));
  if (!graph) notFound();

  return <GraphEditorView graph={graph} />;
}

/** Редактор уже загруженного графа: сохранённого или черновика. */
export function GraphEditorView({ graph }: { graph: Graph }) {
  return (
    <EditorStoreProvider key={graph.id} graph={graph}>
      <ReactFlowProvider>
        <EditorLayout />
      </ReactFlowProvider>
    </EditorStoreProvider>
  );
}

function EditorLayout() {
  const inspectorOpen = useEditorStore((state) => state.inspectorOpen);

  return (
    <Group orientation="horizontal" className="h-full">
      <Panel id="editor" minSize={420}>
        <div className="flex h-full min-w-0 flex-col">
          <EditorHeader />
          <StageStrip />
          <div className="min-h-0 flex-1">
            <GraphCanvas />
          </div>
          <CanvasToolbar />
        </div>
      </Panel>
      {inspectorOpen && <ResizeHandle />}
      {inspectorOpen && (
        <Panel
          id="inspector"
          defaultSize={380}
          minSize={380}
          maxSize={420}
          groupResizeBehavior="preserve-pixel-size"
        >
          <InspectorPanel />
        </Panel>
      )}
    </Group>
  );
}
