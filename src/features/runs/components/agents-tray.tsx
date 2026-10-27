"use client";

import { ChevronUp, History } from "lucide-react";
import type { ReactNode } from "react";

import { PauseGlyph, PlayGlyph, StopGlyph } from "@/components/icons";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import { RingSpinner } from "@/components/ui/ring-spinner";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  type ActiveAgentRow,
  type RecentAgentRow,
  summarizeAgents,
} from "@/features/runs/agents-summary";
import { AgentAvatar, DoneCheck } from "@/features/runs/components/run-badges";
import {
  useRunStore,
  useRunView,
} from "@/features/runs/store/run-store-context";
import { cn } from "@/lib/utils";

/** Аватары в заголовке: первый поверх следующих. */
const STACK_LAYERS = ["z-4", "z-3", "z-2", "z-1"];

/**
 * Агенты этого запуска над полем ввода: кто работает, кто ждёт, кто
 * закончил. Список раскрывается вверх; отсюда же пауза и остановка.
 */
export function AgentsTray() {
  const summary = useRunView(summarizeAgents);
  const open = useRunStore((state) => state.agentsOpen);
  const showRecent = useRunStore((state) => state.showRecent);
  const stopped = useRunStore((state) => state.run.stopped);
  const toggleAgents = useRunStore((state) => state.toggleAgents);
  const toggleRecent = useRunStore((state) => state.toggleRecent);
  const focusFeed = useRunStore((state) => state.focusFeed);
  const { rows, recent, waiting } = summary;
  const waitingAnchor = waiting?.anchor;
  if (rows.length === 0 && recent.length === 0 && !waiting) return null;
  const recentShown = showRecent && recent.length > 0;
  const listOpen = open && (rows.length > 0 || recentShown);

  return (
    <div className="mx-2 overflow-hidden rounded-t-card border border-b-0 border-border-strong bg-tray">
      {listOpen && (
        <div
          id="run-agents-list"
          className="flex max-h-[280px] flex-col gap-px overflow-y-auto border-b border-hover p-1.5"
        >
          {recentShown && (
            <AgentGroup label="Недавние · завершили работу в этом чате">
              {recent.map((row) => (
                <RecentAgent key={row.stepId} row={row} />
              ))}
            </AgentGroup>
          )}
          {rows.length > 0 && (
            <AgentGroup
              label={`${stopped ? "Остановлены" : "Сейчас"} · ${rows.length}`}
            >
              {rows.map((row) => (
                <ActiveAgent key={row.stepId} row={row} />
              ))}
            </AgentGroup>
          )}
        </div>
      )}
      <div className="flex items-center gap-1 p-1">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listOpen ? "run-agents-list" : undefined}
          onClick={toggleAgents}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[9px] rounded-md px-2 py-1 text-left hover:bg-hover"
        >
          {summary.stack.length > 0 && (
            <span aria-hidden className="flex shrink-0 items-center">
              {summary.stack.map((agent, index) => (
                <EntityAvatar
                  key={agent.id}
                  initial={agent.initial}
                  color={agent.avatar.color}
                  tint={agent.avatar.tint}
                  size="xs"
                  className={cn(
                    "relative rounded-md border-[1.5px] border-tray text-micro",
                    STACK_LAYERS[index],
                    index > 0 && "-ml-1.5"
                  )}
                />
              ))}
            </span>
          )}
          <span className="shrink-0 text-ui font-semibold whitespace-nowrap">
            {summary.headline}
          </span>
          <span className="min-w-0 flex-1 truncate text-label text-muted-foreground">
            {summary.details}
          </span>
          <ChevronUp
            aria-hidden
            className={cn(
              "size-3.5 shrink-0 stroke-2 text-subtle-foreground transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
        {waiting && (
          <WaitingChip
            label={waiting.label}
            onClick={waitingAnchor ? () => focusFeed(waitingAnchor) : undefined}
          />
        )}
        {recent.length > 0 && (
          <Tooltip>
            <TooltipTrigger
              aria-pressed={recentShown}
              onClick={toggleRecent}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-[5px] rounded-md px-2 py-[3px] text-meta whitespace-nowrap text-muted-foreground hover:bg-hover",
                recentShown && "bg-active text-foreground hover:bg-active"
              )}
            >
              <History aria-hidden className="size-3 stroke-2" />
              Недавние · {recent.length}
            </TooltipTrigger>
            <TooltipContent side="top">
              Показать недавних: кто уже закончил
            </TooltipContent>
          </Tooltip>
        )}
        {rows.length > 0 && !stopped && <RunControls />}
      </div>
    </div>
  );
}

function AgentGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className="flex flex-col gap-px">
      <h3 className="px-2 pt-1 pb-[3px] text-caption font-normal text-subtle-foreground">
        {label}
      </h3>
      <ul className="flex flex-col gap-px">{children}</ul>
    </section>
  );
}

/** Работающий, спрашивающий или остановленный агент. */
function ActiveAgent({ row }: { row: ActiveAgentRow }) {
  const openHistory = useRunStore((state) => state.openHistory);
  const stopStep = useRunStore((state) => state.stopStep);

  return (
    <li className="flex items-center gap-1 rounded-md pr-1 hover:bg-hover">
      <Tooltip>
        <TooltipTrigger
          onClick={() => openHistory(row.stepId)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[9px] py-[5px] pr-1 pl-2 text-left"
        >
          <span className="relative inline-flex size-6 shrink-0 items-center justify-center">
            <AgentAvatar agent={row.agent} />
            {row.phase === "running" && (
              <RingSpinner
                label="работает"
                className="absolute -right-[3px] -bottom-[3px] size-2.5 bg-tray"
              />
            )}
            {row.phase === "asking" && (
              <span
                aria-hidden
                className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full border-[1.5px] border-tray bg-warning"
              />
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="text-ui font-medium whitespace-nowrap">
                {row.title}
              </span>
              <span className="rounded-lg border border-border-strong px-1.5 text-micro whitespace-nowrap text-muted-foreground">
                {row.tag}
              </span>
            </span>
            <span className="truncate text-label text-muted-foreground">
              {row.activity}
            </span>
          </span>
          <span className="shrink-0 text-caption whitespace-nowrap text-subtle-foreground">
            {row.elapsed}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">Открыть историю агента</TooltipContent>
      </Tooltip>
      {(row.phase === "running" || row.phase === "paused") && (
        <IconButton
          label="Остановить агента · остальные продолжат"
          aria-label={`Остановить агента ${row.title}`}
          tooltipSide="top"
          tooltipAlign="end"
          onClick={() => stopStep(row.stepId)}
          className="size-6 [&_svg]:size-2.5"
        >
          <StopGlyph />
        </IconButton>
      )}
    </li>
  );
}

/** Агент, который уже закончил в этом чате: открывает его историю. */
function RecentAgent({ row }: { row: RecentAgentRow }) {
  const openHistory = useRunStore((state) => state.openHistory);

  return (
    <li>
      <button
        type="button"
        onClick={() => openHistory(row.stepId)}
        className="flex w-full min-w-0 cursor-pointer items-center gap-[9px] rounded-md px-2 py-[5px] text-left hover:bg-hover"
      >
        <AgentAvatar agent={row.agent} className="opacity-80" />
        <span className="shrink-0 text-ui font-medium whitespace-nowrap">
          {row.title}
        </span>
        <span className="min-w-0 flex-1 truncate text-label text-muted-foreground">
          {row.summary}
        </span>
        <DoneCheck />
        <span className="sr-only">готово</span>
        <span className="shrink-0 text-caption whitespace-nowrap text-subtle-foreground">
          {row.duration}
        </span>
      </button>
    </li>
  );
}

/** «ждёт вас: HILT …» — переход к карточке в ленте. */
function WaitingChip({
  label,
  onClick,
}: {
  label: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-warning" />
      <span className="truncate">ждёт вас: {label}</span>
    </>
  );
  const className =
    "inline-flex min-w-0 shrink items-center gap-1.5 rounded-full border border-warning-border bg-warning-surface px-[9px] py-[3px] text-meta whitespace-nowrap text-warning-foreground";
  if (!onClick) return <span className={className}>{content}</span>;
  return (
    <Tooltip>
      <TooltipTrigger
        onClick={onClick}
        className={cn(className, "cursor-pointer")}
      >
        {content}
      </TooltipTrigger>
      <TooltipContent side="top">Перейти к карточке</TooltipContent>
    </Tooltip>
  );
}

/** Пауза и остановка всего запуска. */
function RunControls() {
  const paused = useRunStore((state) => state.run.paused);
  const togglePause = useRunStore((state) => state.togglePause);
  const stopRun = useRunStore((state) => state.stopRun);

  return (
    <>
      <ToolbarDivider className="mx-0.5 h-4" />
      <IconButton
        size="action"
        label={
          paused
            ? "Продолжить выполнение"
            : "Пауза для всех агентов · оркестратор отвечает на вопросы"
        }
        tooltipSide="top"
        tooltipAlign="end"
        aria-pressed={paused}
        onClick={togglePause}
        className="[&_svg]:size-[13px]"
      >
        {paused ? <PlayGlyph /> : <PauseGlyph />}
      </IconButton>
      <IconButton
        size="action"
        label="Остановить выполнение · чат можно продолжить сообщением"
        aria-label="Остановить выполнение"
        tooltipSide="top"
        tooltipAlign="end"
        onClick={stopRun}
        className="[&_svg]:size-3"
      >
        <StopGlyph />
      </IconButton>
    </>
  );
}
