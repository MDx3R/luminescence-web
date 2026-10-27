"use client";

import {
  ArrowRightFromLine,
  ArrowRightToLine,
  Check,
  Lock,
} from "lucide-react";

import {
  FitViewIcon,
  ParallelIcon,
  PauseGlyph,
  StopGlyph,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { RingSpinner } from "@/components/ui/ring-spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getModelOption } from "@/features/models/catalog";
import type { RunTarget } from "@/features/runs/anchors";
import {
  DoneCheck,
  OrchestratorBadge,
  WaitingPill,
} from "@/features/runs/components/run-badges";
import {
  formatCost,
  formatMinutes,
  formatTokens,
} from "@/features/runs/format";
import {
  type MapNode,
  type MapRow,
  type NodeState,
  buildRunMap,
} from "@/features/runs/run-map";
import { runTotals } from "@/features/runs/run-summary";
import {
  useRunStore,
  useRunView,
} from "@/features/runs/store/run-store-context";
import { formatInteger } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Ход запуска: сводка сверху, под ней карта графа сверху вниз.
 * Параллельные агенты — блоком; узел открывает историю агента или место
 * в ленте.
 */
export function RunMapView() {
  const map = useRunView(buildRunMap);
  const graphName = useRunStore((state) => state.context.graph.name);
  const version = useRunStore((state) => state.context.chat.graph.version);
  const setOverviewOpen = useRunStore((state) => state.setOverviewOpen);

  return (
    <div className="flex flex-col px-4 pt-3.5 pb-5">
      <RunSummary />
      <div className="flex items-center gap-1.5 pt-[18px] pb-2.5">
        <span className="min-w-0 flex-1 truncate font-mono text-caption text-subtle-foreground">
          {graphName} · v{version}
        </span>
        <Tooltip>
          <TooltipTrigger
            render={<Button size="sm" onClick={() => setOverviewOpen(true)} />}
            className="h-auto gap-[5px] rounded-md border-border-strong px-2 py-[3px] text-meta text-body-foreground"
          >
            <FitViewIcon aria-hidden className="size-3 stroke-2" />
            Весь граф
          </TooltipTrigger>
          <TooltipContent align="end">
            Показать весь граф, а не только карту
          </TooltipContent>
        </Tooltip>
      </div>
      <ol aria-label="Карта запуска">
        {map.map((row, index) => (
          <MapRowView
            key={row.kind === "node" ? row.node.key : row.key}
            row={row}
            next={map[index + 1]}
          />
        ))}
      </ol>
      <OrchestratorCard />
    </div>
  );
}

function RunSummary() {
  const totals = useRunView(runTotals);
  const budget = useRunStore((state) => state.context.chat.budgetRub);
  const share =
    budget > 0 ? Math.min(100, Math.round((totals.costRub / budget) * 100)) : 0;
  const metrics = [
    { label: "Время", value: formatMinutes(totals.minutes) },
    { label: "Токены", value: formatTokens(totals.tokens) },
    { label: "Стоимость", value: formatCost(totals.costRub) },
  ];

  return (
    <>
      <dl className="grid grid-cols-3 gap-1.5">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg border border-hover px-[9px] py-1.5"
          >
            <dt className="text-caption text-subtle-foreground">
              {metric.label}
            </dt>
            <dd className="truncate text-ui font-medium">{metric.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-[5px] pt-2.5">
        <p className="flex text-meta text-muted-foreground">
          <span className="flex-1">Бюджет запуска</span>
          <span>
            {formatInteger(totals.costRub)} из {formatCost(budget)}
          </span>
        </p>
        <div
          role="progressbar"
          aria-label="Бюджет запуска"
          aria-valuenow={share}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-[5px] overflow-hidden rounded-[3px] bg-hover"
        >
          <div
            className="h-full rounded-[3px] bg-accent"
            style={{ width: `${share}%` }}
          />
        </div>
      </div>
    </>
  );
}

const CURRENT: ReadonlySet<NodeState> = new Set([
  "running",
  "waiting",
  "paused",
  "stopped",
]);

const TARGET_TIP: Record<RunTarget["kind"], string> = {
  history: "Открыть историю агента",
  feed: "Показать в ленте",
};

/** Строка карты: узел или параллельный этап; линия ведёт к следующей. */
function MapRowView({ row, next }: { row: MapRow; next?: MapRow }) {
  // К шагу вне графа линия пунктирная: граф его не задаёт.
  const dashed = next?.kind === "node" && next.node.offGraph;

  return (
    <li className="flex gap-2.5">
      <div className="flex w-[26px] shrink-0 flex-col items-center">
        {row.kind === "node" ? (
          <NodeTile node={row.node} />
        ) : (
          <span
            aria-hidden
            className={cn(
              "inline-flex size-[26px] shrink-0 items-center justify-center rounded-lg bg-chrome text-muted-foreground",
              !row.started && "opacity-60"
            )}
          >
            <ParallelIcon className="size-[13px]" />
          </span>
        )}
        {next && (
          <span
            aria-hidden
            className={cn(
              "min-h-2 flex-1 border-l-[1.5px] border-input",
              dashed && "border-dashed"
            )}
          />
        )}
      </div>
      {row.kind === "node" ? (
        <MapNodeButton
          node={row.node}
          className="-mt-px mb-2.5 -ml-1.5 flex-1 flex-col items-stretch gap-px px-2 py-[3px]"
        />
      ) : (
        <div className="-mt-px mb-3 -ml-1.5 flex min-w-0 flex-1 flex-col gap-[5px]">
          <div className="flex flex-col gap-px px-2 pt-[3px]">
            <span className="text-ui font-medium text-body-foreground">
              {row.label}
            </span>
            <span className="truncate text-meta text-subtle-foreground">
              {row.caption}
            </span>
          </div>
          <ul className="flex flex-col overflow-hidden rounded-[9px] border border-border bg-parallel-surface">
            {row.nodes.map((node, index) => (
              <li
                key={node.key}
                className={cn(index > 0 && "border-t border-separator")}
              >
                <MapNodeButton
                  node={node}
                  className="w-full items-center gap-2 rounded-none px-2 py-1.5"
                  avatar
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

/** Значок узла слева от подписи: буква агента, вход, выход или ромб HILT. */
function NodeTile({ node }: { node: MapNode }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-[26px] shrink-0 items-center justify-center rounded-lg border text-caption font-semibold",
        node.offGraph ? "border-dashed border-off-graph" : "border-transparent",
        !node.agent &&
          (node.kind === "hilt"
            ? "bg-warning-soft text-hilt"
            : "bg-chrome text-muted-foreground"),
        stateRing(node.state),
        node.state === "todo" && "opacity-55"
      )}
      style={
        node.agent && {
          color: node.agent.avatar.color,
          backgroundColor: node.agent.avatar.tint,
        }
      }
    >
      <NodeGlyph node={node} />
    </span>
  );
}

function NodeGlyph({ node }: { node: MapNode }) {
  switch (node.kind) {
    case "agent":
      return node.agent?.initial;
    case "hilt":
      return <span className="size-2 rotate-45 bg-hilt" />;
    case "input":
      return <ArrowRightToLine className="size-[13px] stroke-2" />;
    case "output":
      return <ArrowRightFromLine className="size-[13px] stroke-2" />;
  }
}

/** Работающий узел обведён синим, ждущий вас — жёлтым. */
function stateRing(state: NodeState): string | false {
  if (state === "running") {
    return "ring-[1.5px] ring-accent ring-offset-2 ring-offset-surface";
  }
  return (
    state === "waiting" &&
    "ring-[1.5px] ring-warning ring-offset-2 ring-offset-surface"
  );
}

function NodeStateIcon({ state }: { state: NodeState }) {
  switch (state) {
    case "running":
      return <RingSpinner label="работает" />;
    case "waiting":
      return <WaitingPill />;
    case "paused":
      return (
        <PauseGlyph
          role="img"
          aria-label="пауза"
          className="size-2.5 shrink-0 text-subtle-foreground"
        />
      );
    case "stopped":
      return (
        <StopGlyph
          role="img"
          aria-label="остановлен"
          className="size-[9px] shrink-0 text-subtle-foreground"
        />
      );
    case "done":
      return (
        <>
          <DoneCheck />
          <span className="sr-only">готово</span>
        </>
      );
    case "todo":
      return null;
  }
}

/** Подпись узла: открывает историю агента или место в ленте. */
function MapNodeButton({
  node,
  className,
  avatar = false,
}: {
  node: MapNode;
  className: string;
  /** В блоке параллельного этапа буква агента стоит в самой строке. */
  avatar?: boolean;
}) {
  const openHistory = useRunStore((state) => state.openHistory);
  const focusFeed = useRunStore((state) => state.focusFeed);
  const current = CURRENT.has(node.state);
  const { target } = node;

  return (
    <Tooltip>
      <TooltipTrigger
        render={target ? <button type="button" /> : <div />}
        onClick={
          target
            ? () =>
                target.kind === "history"
                  ? openHistory(target.stepId)
                  : focusFeed(target.anchor)
            : undefined
        }
        className={cn(
          "flex min-w-0 rounded-md text-left",
          target ? "cursor-pointer hover:bg-hover" : "cursor-default",
          current && !avatar && "bg-chrome",
          className
        )}
      >
        {avatar && node.agent && (
          <EntityAvatar
            initial={node.agent.initial}
            color={node.agent.avatar.color}
            tint={node.agent.avatar.tint}
            size="sm"
            className={cn(
              "rounded-[7px] text-micro",
              stateRing(node.state),
              node.state === "todo" && "opacity-55"
            )}
          />
        )}
        <span
          className={cn("flex min-w-0 flex-1 flex-col", !avatar && "gap-px")}
        >
          <span className="flex w-full min-w-0 items-center gap-1.5">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-ui",
                current ? "font-semibold" : "font-medium",
                node.state === "todo" && "text-subtle-foreground"
              )}
            >
              {node.title}
            </span>
            <NodeStateIcon state={node.state} />
            {node.meta && (
              <span className="text-caption whitespace-nowrap text-subtle-foreground">
                {node.meta}
              </span>
            )}
          </span>
          <span className="w-full truncate text-meta leading-snug text-subtle-foreground">
            {node.caption}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent align="end">
        {target ? TARGET_TIP[target.kind] : "Ещё не запускался"}
      </TooltipContent>
    </Tooltip>
  );
}

/** Оркестратор этого чата: модель и права из настроек графа. */
function OrchestratorCard() {
  const model = useRunStore((state) => state.model);
  const orchestrator = useRunStore((state) => state.context.chat.orchestrator);
  const fromGraph = model === orchestrator.model;

  return (
    <section
      aria-label="Оркестратор"
      className="mt-2 flex flex-col gap-2 rounded-lg border border-hover bg-inset px-3 py-2.5"
    >
      <header className="flex items-center gap-2">
        <OrchestratorBadge size="md" />
        <h3 className="shrink-0 text-ui font-semibold">Оркестратор</h3>
        <span className="min-w-0 flex-1 text-right text-meta text-subtle-foreground">
          {getModelOption(model).shortName} ·{" "}
          {fromGraph ? "из настроек графа" : "выбрана в чате"}
        </span>
      </header>
      <p className="text-meta text-subtle-foreground">
        Пресет «Оркестратор» · права заданы в настройках графа
      </p>
      <ul className="flex flex-col gap-2">
        {orchestrator.rights.map((right) => (
          <li
            key={right.label}
            className="flex items-start gap-2 text-label leading-[1.45]"
          >
            {right.locked ? (
              <Lock
                role="img"
                aria-label="нельзя изменить"
                className="mt-0.5 size-[13px] shrink-0 stroke-2 text-warning-foreground"
              />
            ) : (
              <Check
                aria-hidden
                className="mt-0.5 size-[13px] shrink-0 stroke-[2.4] text-success"
              />
            )}
            <span className="flex-1">
              <span className="font-medium">{right.label}</span>
              <span className="text-muted-foreground"> · {right.value}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
