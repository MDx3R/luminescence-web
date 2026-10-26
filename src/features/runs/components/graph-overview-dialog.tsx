"use client";

import {
  ArrowRightFromLine,
  ArrowRightToLine,
  ExternalLink,
  X,
} from "lucide-react";
import Link from "next/link";

import { GraphIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import { RingSpinner } from "@/components/ui/ring-spinner";
import { AgentAvatar, DoneCheck } from "@/features/runs/components/run-badges";
import {
  type EdgeTone,
  type OverviewNode,
  OVERVIEW_NODE_HEIGHT,
  buildGraphOverview,
} from "@/features/runs/graph-overview";
import {
  useRunStore,
  useRunView,
} from "@/features/runs/store/run-store-context";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const EDGE_TONE: Record<EdgeTone, string> = {
  passed: "stroke-progress-passed stroke-[1.6]",
  current: "stroke-accent stroke-2",
  next: "stroke-progress-next stroke-[1.6]",
  ahead: "stroke-progress-ahead stroke-[1.6]",
  rework: "stroke-rework stroke-[1.4]",
};

const LEGEND: { label: string; className: string }[] = [
  { label: "пройдено", className: "border-t-2 border-progress-passed" },
  { label: "сейчас", className: "border-t-2 border-accent" },
  { label: "впереди", className: "border-t-2 border-progress-ahead" },
  { label: "доработка", className: "border-t-[1.5px] border-rework" },
];

/**
 * Весь граф поверх чата: только просмотр, узлы показывают состояние этого
 * чата. Агент открывает свою историю, HILT — свою карточку в ленте.
 */
export function GraphOverviewDialog() {
  const open = useRunStore((state) => state.overviewOpen);
  const setOpen = useRunStore((state) => state.setOverviewOpen);
  const graph = useRunStore((state) => state.context.graph);
  const version = useRunStore((state) => state.context.chat.graph.version);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[1380px]">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border pr-2.5 pl-[18px]">
          <GraphIcon className="size-[15px] stroke-[1.8] text-muted-foreground" />
          <DialogTitle>{graph.name}</DialogTitle>
          <span className="rounded-lg bg-separator px-[7px] py-px text-meta text-muted-foreground">
            v{version}
          </span>
          <span className="text-label text-subtle-foreground">
            только просмотр · состояние этого чата
          </span>
          <span className="flex-1" />
          <Link
            href={routes.graph(graph.id)}
            className={cn(buttonVariants(), "px-2.5")}
          >
            <ExternalLink aria-hidden className="size-[13px] stroke-2" />
            Открыть в редакторе
          </Link>
          <IconButton
            label="Закрыть"
            tooltipAlign="end"
            render={<DialogClose />}
          >
            <X />
          </IconButton>
        </header>
        {open && <OverviewCanvas />}
      </DialogContent>
    </Dialog>
  );
}

function OverviewCanvas() {
  const overview = useRunView(buildGraphOverview);
  const openHistory = useRunStore((state) => state.openHistory);

  return (
    <>
      <div className="overflow-x-auto bg-background bg-[radial-gradient(var(--color-border-strong)_1px,transparent_1px)] bg-size-[18px_18px]">
        <div
          className="relative mx-auto"
          style={{ width: overview.width, height: overview.height }}
        >
          {overview.boxes.map((box) => (
            <div
              key={box.key}
              className="absolute rounded-[14px] border-[1.5px] border-dashed border-accent-ring bg-accent-soft/35"
              style={{
                left: box.x,
                top: box.y,
                width: box.width,
                height: box.height,
              }}
            >
              <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-caption whitespace-nowrap text-muted-foreground">
                параллельно · {box.count} · дальше ждут все входы
              </span>
            </div>
          ))}
          <svg
            aria-hidden
            width={overview.width}
            height={overview.height}
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {overview.edges.map((edge) => (
              <path
                key={edge.key}
                d={edge.path}
                fill="none"
                strokeLinecap="round"
                className={cn(
                  EDGE_TONE[edge.tone],
                  edge.chosen && "stroke-[2.2]"
                )}
              />
            ))}
          </svg>
          {overview.labels.map((label) => (
            <span
              key={label.key}
              className="absolute top-[18px] w-20 -translate-x-1/2 bg-background text-center text-caption text-subtle-foreground"
              style={{ left: label.x }}
            >
              {label.text}
            </span>
          ))}
          {overview.nodes.map((node) => (
            <OverviewNodeButton key={node.key} node={node} />
          ))}
        </div>
      </div>
      <footer className="flex flex-wrap items-center gap-4 border-t border-border px-[18px] py-2.5 text-meta text-muted-foreground">
        {LEGEND.map((item) => (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("w-[18px]", item.className)} />
            {item.label}
          </span>
        ))}
        <span>Узел ждёт все входы, кроме входов от HILT</span>
        <span className="flex-1" />
        {overview.offGraph.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            Вне графа в этом чате:
            {overview.offGraph.map((step) => (
              <button
                key={step.stepId}
                type="button"
                onClick={() => openHistory(step.stepId)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-dashed border-off-graph bg-surface py-0.5 pr-2 pl-[3px] text-meta text-foreground hover:bg-hover"
              >
                <AgentAvatar agent={step.agent} size="2xs" />
                {step.agent.name} · {step.done ? "готово" : "работает"}
              </button>
            ))}
          </span>
        )}
      </footer>
    </>
  );
}

function OverviewNodeButton({ node }: { node: OverviewNode }) {
  const openHistory = useRunStore((state) => state.openHistory);
  const focusFeed = useRunStore((state) => state.focusFeed);
  const showToast = useRunStore((state) => state.showToast);
  const { target } = node;

  return (
    <button
      type="button"
      onClick={() => {
        if (!target) showToast("Этот узел ещё не запускался в этом чате");
        else if (target.kind === "history") openHistory(target.stepId);
        else focusFeed(target.anchor);
      }}
      className={cn(
        "absolute flex items-center gap-2 rounded-[10px] border bg-surface px-[9px] text-left",
        target ? "cursor-pointer" : "cursor-default",
        node.state === "running" && "border-accent ring-3 ring-accent/16",
        node.state === "waiting" && "border-warning ring-3 ring-warning/16",
        node.state !== "running" &&
          node.state !== "waiting" &&
          "border-border-strong shadow-node",
        node.state === "todo" && "opacity-60"
      )}
      style={{
        left: node.x,
        top: node.y,
        width: node.width,
        height: OVERVIEW_NODE_HEIGHT,
      }}
    >
      <OverviewNodeTile node={node} />
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className="truncate text-label font-semibold">{node.name}</span>
        <span
          className={cn(
            "flex items-center gap-1 overflow-hidden text-caption whitespace-nowrap",
            node.state === "waiting" && "text-warning-foreground",
            node.state === "running" && "text-link",
            node.state !== "waiting" &&
              node.state !== "running" &&
              "text-subtle-foreground"
          )}
        >
          {node.state === "running" && (
            <RingSpinner className="size-[9px] border-[1.5px]" />
          )}
          {node.state === "done" && <DoneCheck className="size-2.5" />}
          {node.status}
        </span>
      </span>
    </button>
  );
}

function OverviewNodeTile({ node }: { node: OverviewNode }) {
  if (node.agent) {
    return (
      <EntityAvatar
        initial={node.agent.initial}
        color={node.agent.avatar.color}
        tint={node.agent.avatar.tint}
        className="rounded-[7px] text-caption"
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px]",
        node.kind === "hilt"
          ? "bg-warning-soft"
          : "bg-chrome text-muted-foreground"
      )}
    >
      {node.kind === "hilt" && <span className="size-2 rotate-45 bg-hilt" />}
      {node.kind === "input" && (
        <ArrowRightToLine className="size-[13px] stroke-2" />
      )}
      {node.kind === "output" && (
        <ArrowRightFromLine className="size-[13px] stroke-2" />
      )}
    </span>
  );
}
