"use client";

import { useReactFlow, useStore, useViewport } from "@xyflow/react";
import type { MouseEvent } from "react";

import type { EditorNode } from "@/features/graph-editor/model/flow";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { cn } from "@/lib/utils";

/** Внутренний размер карты: 180×38 по макету минус рамка в 1px. */
const WIDTH = 178;
const HEIGHT = 36;
/** Наименьший размер узла на карте, чтобы инструменты не пропадали. */
const MIN_NODE_SIZE = 2;

function colorClassOf(node: EditorNode): string {
  switch (node.type) {
    case "agent":
      return "bg-minimap-agent";
    case "hilt":
      return "bg-minimap-hilt";
    case "tool":
      return node.data.variant === "group"
        ? "bg-minimap-group"
        : "bg-minimap-tool";
    case "graphInput":
    case "graphOutput":
      return "bg-minimap-terminal";
  }
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max);
}

/**
 * Мини-карта по макету: граф целиком вписан в карту, рамка показывает
 * видимую часть холста, клик переносит к точке. Встроенная MiniMap из xyflow
 * вписывает ещё и область просмотра, из-за чего граф на ней мельчает.
 */
export function CanvasMinimap() {
  const nodes = useEditorStore((state) => state.nodes);
  const { x, y, zoom } = useViewport();
  const canvasWidth = useStore((state) => state.width);
  const canvasHeight = useStore((state) => state.height);
  const { setCenter, fitView } = useReactFlow();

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
  // Граф по центру карты по той оси, по которой он не заполняет её целиком.
  const offsetX = (WIDTH - (maxX - minX) * scale) / 2;
  const offsetY = (HEIGHT - (maxY - minY) * scale) / 2;

  const toMapX = (flowX: number) => offsetX + (flowX - minX) * scale;
  const toMapY = (flowY: number) => offsetY + (flowY - minY) * scale;
  const toFlowX = (mapX: number) => minX + (mapX - offsetX) / scale;
  const toFlowY = (mapY: number) => minY + (mapY - offsetY) / scale;

  // Видимая часть холста, обрезанная краями карты.
  const viewLeft = clamp(toMapX(-x / zoom), WIDTH);
  const viewTop = clamp(toMapY(-y / zoom), HEIGHT);
  const viewRight = clamp(toMapX((canvasWidth - x) / zoom), WIDTH);
  const viewBottom = clamp(toMapY((canvasHeight - y) / zoom), HEIGHT);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    // Enter и пробел дают клик без координат: тогда показываем граф целиком.
    if (event.detail === 0) {
      void fitView();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    void setCenter(
      toFlowX(event.clientX - rect.left - event.currentTarget.clientLeft),
      toFlowY(event.clientY - rect.top - event.currentTarget.clientTop),
      { zoom }
    );
  }

  return (
    <button
      type="button"
      aria-label="Мини-карта: клик переносит к месту, Enter вписывает граф"
      onClick={handleClick}
      className="relative h-[38px] w-[180px] shrink-0 cursor-pointer overflow-hidden rounded-md border border-border-strong bg-surface"
    >
      {nodes.map((node) => (
        <span
          key={node.id}
          aria-hidden
          className={cn("absolute rounded-[1px]", colorClassOf(node))}
          style={{
            left: toMapX(node.position.x),
            top: toMapY(node.position.y),
            width: Math.max(MIN_NODE_SIZE, (node.width ?? 0) * scale),
            height: Math.max(MIN_NODE_SIZE, (node.height ?? 0) * scale),
          }}
        />
      ))}
      <span
        aria-hidden
        className="absolute rounded-sm border border-accent bg-accent/6"
        style={{
          left: viewLeft,
          top: viewTop,
          width: viewRight - viewLeft,
          height: viewBottom - viewTop,
        }}
      />
    </button>
  );
}
