"use client";

import { ChevronLeft, LoaderCircle } from "lucide-react";

import { StopGlyph } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { hasStepCard, stepAnchor } from "@/features/runs/anchors";
import {
  AgentAvatar,
  DoneCheck,
  FileChips,
  OffGraphTag,
  OrchestratorBadge,
  StepActivityLine,
  StepPhaseLabel,
  WaitingPill,
} from "@/features/runs/components/run-badges";
import { StepFiles } from "@/features/runs/components/step-files";
import { findStep } from "@/features/runs/context";
import type { StepPhase, TraceRow } from "@/features/runs/status";
import {
  type StepView,
  type TraceTone,
  describeStep,
  stepProgress,
  stepWhere,
  traceTone,
} from "@/features/runs/step-view";
import { useRunStore } from "@/features/runs/store/run-store-context";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { ACTION_FORMS } from "@/lib/word-forms";

const TRACE_TONE: Record<TraceTone, string> = {
  think: "text-trace-think",
  ask: "text-trace-ask",
  "hand-off": "text-trace-hand-off",
  tool: "text-trace-tool",
};

/**
 * История агента вместо ленты: задача от оркестратора, указания, весь ход
 * работы и итог. У каждого агента запуска своя.
 */
export function AgentHistory({ stepId }: { stepId: string }) {
  const context = useRunStore((state) => state.context);
  const run = useRunStore((state) => state.run);
  const closeHistory = useRunStore((state) => state.closeHistory);
  const focusFeed = useRunStore((state) => state.focusFeed);
  const stopStep = useRunStore((state) => state.stopStep);
  const step = findStep(context, stepId);
  const view = describeStep(context, run, stepId);
  const answer = run.steps[stepId]?.answer;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-[740px] flex-col gap-4 px-6 pt-3.5 pb-5">
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            onClick={closeHistory}
            className="gap-[5px] rounded-md py-1 pr-[9px] pl-[5px] text-body-foreground"
          >
            <ChevronLeft aria-hidden className="size-[15px] stroke-2" />К чату
            запуска
          </Button>
          <span className="flex-1" />
          {hasStepCard(run, stepId) && (
            <Button
              variant="ghost"
              onClick={() => focusFeed(stepAnchor(stepId))}
              className="rounded-md px-[9px] py-1 text-label"
            >
              Показать в ленте
            </Button>
          )}
        </div>

        <header className="flex items-center gap-3">
          <AgentAvatar agent={view.agent} size="2xl" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate text-[15px] font-semibold">
                {view.title}
              </h2>
              {view.offGraph && <OffGraphTag />}
              <HistoryPhase phase={view.phase} />
            </div>
            <p className="truncate text-label text-subtle-foreground">
              {stepWhere(context, stepId)} · {stepProgress(view)}
            </p>
          </div>
          {view.stoppable && (
            <Tooltip>
              <TooltipTrigger
                render={<Button onClick={() => stopStep(stepId)} />}
                className="px-2.5 text-label"
              >
                <StopGlyph aria-hidden className="size-2.5" />
                Остановить
              </TooltipTrigger>
              <TooltipContent align="end">
                Остановить только этого агента
              </TooltipContent>
            </Tooltip>
          )}
        </header>

        <section
          aria-label="Задача от оркестратора"
          className="flex flex-col gap-2 rounded-[10px] border border-border bg-surface px-3.5 pt-[11px] pb-3"
        >
          <h3 className="flex items-center gap-2 text-label font-semibold">
            <OrchestratorBadge size="sm" />
            Задача от оркестратора
          </h3>
          <p className="text-title leading-[1.55]">{step.task}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-meta text-subtle-foreground">Входы:</span>
            <FileChips names={step.inputs} />
          </div>
          {view.notes.length > 0 && (
            <div className="flex flex-col gap-1 rounded-[7px] bg-chrome px-2.5 py-[7px] text-label leading-[1.45]">
              <span className="text-muted-foreground">
                Указания по ходу работы
              </span>
              {view.notes.map((note, index) => (
                <span key={index}>«{note}»</span>
              ))}
            </div>
          )}
        </section>

        <section aria-label="Ход работы" className="flex flex-col gap-0.5">
          <h3 className="flex items-baseline gap-2 pb-1.5 text-label font-semibold">
            Ход работы
            <span className="text-meta font-normal text-subtle-foreground">
              {formatCount(view.trace.length, ACTION_FORMS)}
              {view.phase !== "done" && " пока"}
            </span>
          </h3>
          <ol className="flex flex-col gap-0.5">
            {view.trace.map((row, index) => (
              <TraceItem
                key={index}
                row={row}
                question={step.question?.text}
                answer={answer}
              />
            ))}
          </ol>
          {view.phase !== "done" && (
            <StepActivityLine
              phase={view.phase}
              text={view.activity}
              className="pt-1.5 pl-3"
            />
          )}
        </section>

        {view.phase === "done" && <StepResult view={view} />}
      </div>
    </div>
  );
}

function HistoryPhase({ phase }: { phase: StepPhase }) {
  switch (phase) {
    case "done":
      return (
        <span className="inline-flex items-center gap-1 text-meta text-approve-foreground">
          <DoneCheck />
          готово
        </span>
      );
    case "asking":
      return <WaitingPill />;
    default:
      return <StepPhaseLabel phase={phase} />;
  }
}

function TraceItem({
  row,
  question,
  answer,
}: {
  row: TraceRow;
  question?: string;
  answer?: string;
}) {
  return (
    <li className="flex flex-col gap-1 border-l-[1.5px] border-border py-[5px] pl-3">
      <div className="flex items-baseline gap-2.5 text-ui leading-normal">
        <span
          className={cn(
            "shrink-0 font-mono text-label",
            TRACE_TONE[traceTone(row.title)]
          )}
        >
          {row.title}
        </span>
        <span className="min-w-0 flex-1 text-body-foreground">
          {row.detail}
        </span>
        {row.live && (
          <LoaderCircle
            role="img"
            aria-label="выполняется"
            className="size-3 shrink-0 animate-spin-fast self-center stroke-3 text-accent"
          />
        )}
        {!row.current && (
          <span className="shrink-0 text-caption text-subtle-foreground">
            {row.duration}
          </span>
        )}
      </div>
      {row.ask && question && (
        <div className="flex flex-col gap-[3px] rounded-[7px] border border-warning-border bg-warning-surface px-2.5 py-[7px] text-label leading-[1.45]">
          <span>{question}</span>
          <span className="text-warning-foreground">
            {row.ask.waiting || answer === undefined
              ? "Ждёт вашего ответа в чате запуска"
              : `Ответ: «${answer}»`}
          </span>
        </div>
      )}
    </li>
  );
}

/** Итог агента: его текст и файлы, которые дописала система. */
function StepResult({ view }: { view: StepView }) {
  return (
    <section
      aria-label="Итог агента"
      className="flex flex-col gap-2 rounded-[10px] border border-border bg-surface px-3.5 pt-[11px] pb-3"
    >
      <h3 className="flex items-center gap-2 text-label font-semibold">
        <AgentAvatar agent={view.agent} size="2xs" />
        Итог агента
        <span className="text-meta font-normal text-subtle-foreground">
          текст агента, файлы дописала система
        </span>
      </h3>
      <p className="text-title leading-[1.6]">{view.summary}</p>
      <StepFiles files={view.files} />
    </section>
  );
}
