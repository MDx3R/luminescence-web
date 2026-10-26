"use client";

import {
  Background,
  BackgroundVariant,
  type NodeChange,
  ReactFlow,
} from "@xyflow/react";
import { useCallback, useMemo } from "react";

import { edgeTypes } from "@/features/graph-editor/edges/edge-types";
import {
  type CanvasNode,
  type EditorEdge,
  type EditorNode,
  createStageResolver,
} from "@/features/graph-editor/model/flow";
import {
  STAGE_FRAME_ID_PREFIX,
  buildStageFrames,
} from "@/features/graph-editor/model/stage-frames";
import { nodeTypes } from "@/features/graph-editor/nodes/node-types";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";

/** Масштаб 100%, граф прижат к левому верхнему углу, как в макете. */
const DEFAULT_VIEWPORT = { x: 0, y: 0, zoom: 1 };

export function GraphCanvas() {
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const stages = useEditorStore((state) => state.stages);
  const focusedStageId = useEditorStore((state) => state.focusedStageId);
  const showStageFrames = useEditorStore((state) => state.showStageFrames);
  const applyNodeChanges = useEditorStore((state) => state.applyNodeChanges);
  const applyEdgeChanges = useEditorStore((state) => state.applyEdgeChanges);

  const canvasNodes = useMemo<CanvasNode[]>(() => {
    // При выбранном этапе остальные узлы приглушаются, но остаются на месте.
    const stageOf = createStageResolver(nodes);
    const visibleNodes = nodes.map((node) => {
      const stageId = stageOf(node);
      const dimmed = focusedStageId !== null && stageId !== focusedStageId;
      return dimmed
        ? { ...node, style: { ...node.style, opacity: 0.3 } }
        : node;
    });
    const frames = showStageFrames
      ? buildStageFrames(nodes, stages, focusedStageId).map((frame) =>
          focusedStageId !== null && !frame.data.highlighted
            ? { ...frame, style: { opacity: 0.5 } }
            : frame
        )
      : [];
    return [...frames, ...visibleNodes];
  }, [nodes, stages, focusedStageId, showStageFrames]);

  // Рамки этапов вычисляются из узлов и в сторе не хранятся.
  const handleNodesChange = useCallback(
    (changes: NodeChange<CanvasNode>[]) =>
      applyNodeChanges(
        changes.filter(
          (change): change is NodeChange<EditorNode> =>
            !("id" in change && change.id.startsWith(STAGE_FRAME_ID_PREFIX))
        )
      ),
    [applyNodeChanges]
  );

  return (
    <ReactFlow<CanvasNode, EditorEdge>
      nodes={canvasNodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={handleNodesChange}
      onEdgesChange={applyEdgeChanges}
      defaultViewport={DEFAULT_VIEWPORT}
      minZoom={0.25}
      maxZoom={2}
      // Связи пока не редактируются: новые рёбра не тянутся, узлы не удаляются.
      nodesConnectable={false}
      deleteKeyCode={null}
      aria-label="Холст графа"
      className="bg-chrome"
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={18}
        size={2}
        color="var(--color-grid-dot)"
      />
    </ReactFlow>
  );
}
