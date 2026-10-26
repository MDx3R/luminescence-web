import { cva, type VariantProps } from "class-variance-authority";
import { Check } from "lucide-react";

import { FileIcon, OrchestratorIcon, PauseGlyph } from "@/components/icons";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { RingSpinner } from "@/components/ui/ring-spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { RunAgent } from "@/features/runs/model";
import type { StepPhase } from "@/features/runs/status";
import { cn } from "@/lib/utils";

const orchestratorBadgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center bg-foreground text-background",
  {
    variants: {
      size: {
        /** Указание от оркестратора в карточке шага. */
        "2xs": "size-3.5 rounded-sm [&_svg]:size-2 [&_svg]:stroke-3",
        /** Строка о ходе графа. */
        xs: "size-4 rounded-[5px] [&_svg]:size-[9px] [&_svg]:stroke-[2.6]",
        sm: "size-[18px] rounded-[5px] [&_svg]:size-2.5 [&_svg]:stroke-[2.6]",
        md: "size-5 rounded-md [&_svg]:size-3",
        /** Сообщение оркестратора и план. */
        lg: "size-[22px] rounded-[7px] [&_svg]:size-[13px]",
      },
    },
    defaultVariants: { size: "lg" },
  }
);

/** Тёмная плитка оркестратора. */
export function OrchestratorBadge({
  size,
  className,
}: VariantProps<typeof orchestratorBadgeVariants> & { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(orchestratorBadgeVariants({ size }), className)}
    >
      <OrchestratorIcon />
    </span>
  );
}

/** Аватар агента запуска. */
export function AgentAvatar({
  agent,
  size = "sm",
  className,
}: {
  agent: RunAgent;
  size?: "2xs" | "sm" | "2xl";
  className?: string;
}) {
  return (
    <EntityAvatar
      initial={agent.initial}
      color={agent.avatar.color}
      tint={agent.avatar.tint}
      size={size}
      className={className}
    />
  );
}

/** Файл в сообщении или карточке: только имя, без действий. */
export function FileChip({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-[5px] rounded-md border border-border bg-surface py-[3px] pr-2 pl-1.5 text-meta">
      <FileIcon className="size-[13px] shrink-0 stroke-[1.8] text-muted-foreground" />
      {name}
    </span>
  );
}

export function FileChips({
  names,
  className,
}: {
  names: string[];
  className?: string;
}) {
  if (names.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {names.map((name) => (
        <FileChip key={name} name={name} />
      ))}
    </div>
  );
}

/** Шаг вне графа: оркестратор вызвал агента сам, по плану. */
export function OffGraphTag() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<span />}
        className="rounded-lg border border-dashed border-off-graph px-1.5 py-px text-micro whitespace-nowrap text-link"
      >
        вне графа
      </TooltipTrigger>
      <TooltipContent>Оркестратор вызвал агента не по графу</TooltipContent>
    </Tooltip>
  );
}

/** «ждёт вас» на жёлтой подложке: решение за пользователем. */
export function WaitingPill() {
  return (
    <span className="rounded-lg bg-warning-soft px-[7px] py-px text-micro whitespace-nowrap text-warning-foreground">
      ждёт вас
    </span>
  );
}

export function DoneCheck({ className }: { className?: string }) {
  return (
    <Check
      aria-hidden
      className={cn("size-3 shrink-0 stroke-[2.6] text-success", className)}
    />
  );
}

/**
 * Что с шагом сейчас, справа в заголовке карточки: работает, пауза,
 * остановлен или ждёт ответа. Готовый шаг показывает своё время сам.
 */
export function StepPhaseLabel({
  phase,
}: {
  phase: Exclude<StepPhase, "done">;
}) {
  switch (phase) {
    case "running":
      return (
        <span className="inline-flex items-center gap-1.5 text-meta whitespace-nowrap text-link">
          <RingSpinner />
          работает
        </span>
      );
    case "paused":
      return (
        <span className="inline-flex items-center gap-[5px] text-meta text-muted-foreground">
          <PauseGlyph className="size-2.5 text-subtle-foreground" />
          пауза
        </span>
      );
    case "stopped":
      return (
        <span className="text-meta text-muted-foreground">остановлен</span>
      );
    case "asking":
      return (
        <span className="inline-flex items-center gap-1.5 text-meta whitespace-nowrap text-warning-foreground">
          <span aria-hidden className="size-1.5 rounded-full bg-warning" />
          ждёт вас
        </span>
      );
  }
}

/** Строка «что агент делает сейчас» с точкой состояния. */
export function StepActivityLine({
  phase,
  text,
  className,
}: {
  phase: Exclude<StepPhase, "done">;
  text: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-[7px] text-ui text-muted-foreground",
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          phase === "asking" && "bg-warning",
          phase === "running" && "animate-pulse-soft bg-accent",
          (phase === "paused" || phase === "stopped") && "bg-idle"
        )}
      />
      {text}
    </p>
  );
}
