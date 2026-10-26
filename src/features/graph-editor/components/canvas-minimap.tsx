"use client";

import { useReactFlow, useStore, useViewport } from "@xyflow/react";
import type { MouseEvent } from "react";

import { CANVAS_COLORS } from "@/features/graph-editor/model/canvas-colors";
import type { EditorNode } from "@/features/graph-editor/model/flow";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";

const WIDTH = 180;
const HEIGHT = 38;
/** Наименьший размер узла на карте, чтобы инструменты не пропадали. */
const MIN_NODE_SIZE = 2;

function colorOf(node: EditorNode): string {
  switch (node.type) {
    case "agent":
      return CANVAS_COLORS.minimap.agent;
    case "hilt":
      return CANVAS_COLORS.minimap.hilt;
    case "tool":
      return node.data.variant === "group"
        ? CANVAS_COLORS.minimap.group
        : CANVAS_COLORS.minimap.tool;
    case "graphInput":
    case "graphOutput":
      return CANVAS_COLORS.minimap.terminal;
  }
}

/**
 * Мини-карта по макету: граф вписан в карту по ширине, рамка показывает
 * видимую часть холста, клик переносит к точке. Встроенная MiniMap из xyflow
 * вписывает ещё и область просмотра, из-за чего граф на ней мельчает.
 */
export function CanvasMinimap() {
  const nodes = useEditorStore((state) => state.nodes);
  const { x, y, zoom } = useViewport();
  const canvasWidth = useStore((state) => state.width);
  const canvasHeight = useStore((state) => state.height);
  const { setCenter } = useReactFlow();

  if (nodes.length === 0) return null;

  const minX = Math.min(...nodes.map((node) => node.position.x));
  const minY = Math.min(...nodes.map((node) => node.position.y));
  const maxX = Math.max(
    ...nodes.map((node) => node.position.x + (node.width ?? 0))
  );
  const maxY = Math.max(
    ...nodes.map((node) => node.position.y + (node.height ?? 0))
  );
  const scale = Math.min(WIDTH / (maxX - minX), HEIGHT / (maxY - minY));

  const toMap = (flowX: number, flowY: number) => ({
    left: (flowX - minX) * scale,
    top: (flowY - minY) * scale,
  });

  const view = toMap(-x / zoom, -y / zoom);
  const viewWidth = (canvasWidth / zoom) * scale;
  const viewHeight = (canvasHeight / zoom) * scale;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    void setCenter(
      minX + (event.clientX - rect.left) / scale,
      minY + (event.clientY - rect.top) / scale,
      { zoom }
    );
  }

  return (
    <button
      type="button"
      aria-label="Мини-карта: перейти к месту на холсте"
      onClick={handleClick}
      className="relative h-[38px] w-[180px] shrink-0 cursor-pointer overflow-hidden rounded-md border border-border-strong bg-surface"
    >
      {nodes.map((node) => {
        const { left, top } = toMap(node.position.x, node.position.y);
        return (
          <span
            key={node.id}
            aria-hidden
            className="absolute rounded-[1px]"
            style={{
              left,
              top,
              width: Math.max(MIN_NODE_SIZE, (node.width ?? 0) * scale),
              height: Math.max(MIN_NODE_SIZE, (node.height ?? 0) * scale),
              backgroundColor: colorOf(node),
            }}
          />
        );
      })}
      <span
        aria-hidden
        className="absolute rounded-sm border border-accent bg-accent/6"
        style={{
          left: Math.max(0, view.left),
          top: Math.max(0, view.top),
          width: Math.min(viewWidth, WIDTH),
          height: Math.min(viewHeight, HEIGHT - 2),
        }}
      />
    </button>
  );
}
