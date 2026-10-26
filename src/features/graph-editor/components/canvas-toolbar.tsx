"use client";

import { MiniMap, useReactFlow, useViewport } from "@xyflow/react";

import {
  AutoLayoutIcon,
  FitViewIcon,
  StageFramesIcon,
} from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import type { CanvasNode } from "@/features/graph-editor/model/flow";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { cn } from "@/lib/utils";

const MINIMAP_SIZE = { width: 180, height: 38 };

/** Пастельные тона узлов на мини-карте, как в макете. */
function minimapColor(node: CanvasNode): string {
  switch (node.type) {
    case "agent":
      return "#C7C7F0";
    case "hilt":
      return "#EBCB8E";
    case "tool":
      return node.data.variant === "group" ? "#B9CDF5" : "#A6D8D2";
    case "graphInput":
    case "graphOutput":
      return "#9BD3B8";
    case "stageFrame":
      return "transparent";
  }
}

/** Нижняя панель холста: масштаб, раскладка, рамки этапов, легенда, мини-карта. */
export function CanvasToolbar() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { zoom } = useViewport();
  const showStageFrames = useEditorStore((state) => state.showStageFrames);
  const toggleStageFrames = useEditorStore((state) => state.toggleStageFrames);

  return (
    <div className="flex h-[51px] shrink-0 items-center gap-1.5 border-t border-border px-3">
      <ZoomButton label="Уменьшить масштаб" onClick={() => zoomOut()}>
        −
      </ZoomButton>
      <span className="min-w-[38px] text-center font-mono text-meta text-muted-foreground">
        {Math.round(zoom * 100)}%
      </span>
      <ZoomButton label="Увеличить масштаб" onClick={() => zoomIn()}>
        +
      </ZoomButton>
      <IconButton
        size="sm"
        label="Вписать граф в экран"
        onClick={() => fitView()}
      >
        <FitViewIcon />
      </IconButton>
      <IconButton size="sm" label="Авто-раскладка слева направо" disabled>
        <AutoLayoutIcon />
      </IconButton>
      <IconButton
        size="sm"
        label="Рамки этапов"
        active={showStageFrames}
        aria-pressed={showStageFrames}
        onClick={toggleStageFrames}
      >
        <StageFramesIcon />
      </IconButton>
      <Legend />
      <div className="flex-1" />
      <MiniMap<CanvasNode>
        ariaLabel="Мини-карта"
        nodeColor={minimapColor}
        nodeBorderRadius={1}
        maskColor="rgb(91 91 214 / 0.06)"
        maskStrokeColor="#5B5BD6"
        pannable
        zoomable
        style={MINIMAP_SIZE}
        className="static! m-0! overflow-hidden rounded-md border border-border-strong bg-surface"
      />
    </div>
  );
}

function ZoomButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="size-7 cursor-pointer rounded-md border border-border-strong text-foreground hover:bg-hover"
    >
      {children}
    </button>
  );
}

function Legend() {
  return (
    <div className="ml-2.5 flex flex-wrap gap-3 text-meta text-muted-foreground">
      <LegendItem lineClassName="border-solid border-edge">передача</LegendItem>
      <LegendItem lineClassName="border-dashed border-edge">
        подключение
      </LegendItem>
      <LegendItem lineClassName="border-solid border-rework">
        доработка
      </LegendItem>
    </div>
  );
}

function LegendItem({
  lineClassName,
  children,
}: {
  lineClassName: string;
  children: string;
}) {
  return (
    <span className="inline-flex items-center gap-[5px]">
      <span aria-hidden className={cn("w-4 border-t-[1.5px]", lineClassName)} />
      {children}
    </span>
  );
}
