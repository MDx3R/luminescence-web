"use client";

import { useReactFlow, useViewport } from "@xyflow/react";
import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";

import {
  AutoLayoutIcon,
  FitViewIcon,
  StageFramesIcon,
} from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { CanvasMinimap } from "@/features/graph-editor/components/canvas-minimap";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { cn } from "@/lib/utils";

/** Нижняя панель холста: масштаб, раскладка, рамки этапов, легенда, мини-карта. */
export function CanvasToolbar() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { zoom } = useViewport();
  const showStageFrames = useEditorStore((state) => state.showStageFrames);
  const toggleStageFrames = useEditorStore((state) => state.toggleStageFrames);

  return (
    <div className="flex h-[51px] shrink-0 items-center gap-1.5 border-t border-border px-3">
      <ZoomButton label="Уменьшить масштаб" onClick={() => zoomOut()}>
        <Minus />
      </ZoomButton>
      <span className="min-w-[38px] text-center font-mono text-meta text-muted-foreground">
        {Math.round(zoom * 100)}%
      </span>
      <ZoomButton label="Увеличить масштаб" onClick={() => zoomIn()}>
        <Plus />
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
      <CanvasMinimap />
    </div>
  );
}

/** Кнопки масштаба в рамке, как в макете, в отличие от остальных иконок. */
function ZoomButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <IconButton
      size="sm"
      label={label}
      onClick={onClick}
      className="border border-border-strong text-foreground"
    >
      {children}
    </IconButton>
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
